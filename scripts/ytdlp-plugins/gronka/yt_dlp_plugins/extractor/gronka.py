from yt_dlp.extractor.common import InfoExtractor
from yt_dlp.extractor.xhamster import XHamsterIE
from yt_dlp.utils import decode_base_n, int_or_none, traverse_obj, url_or_none


class XHamsterShortsIE(InfoExtractor):
    IE_NAME = 'xhamster:shorts'
    _VALID_URL = r'https?://(?:[^/?#]+\.)?xhamster\.com/shorts/(?:[^/?#]+-)?(?P<id>xh\w+)'

    def _real_extract(self, url):
        video_id = self._match_id(url)
        webpage = self._download_webpage(url, video_id)
        initials = self._search_json(r'window\.initials\s*=', webpage, 'initials', video_id)
        # US visitors get an age-gated page with no momentProps; the geo proxy gets the real one.
        moment = traverse_obj(initials, ('layoutPage', 'momentProps', {dict}))
        if not moment:
            self.raise_geo_restricted('this short is age-gated where the request came from')
        formats = []
        for source in traverse_obj(moment, ('sources', 'standard', 'h264', lambda _, v: url_or_none(v['url']))):
            if source['url'].endswith('.m3u8'):
                formats.extend(self._extract_m3u8_formats(
                    source['url'], video_id, 'mp4', m3u8_id='hls', fatal=False))
            else:
                formats.append({
                    'url': source['url'],
                    'format_id': source.get('quality'),
                    'height': int_or_none(str(source.get('quality')).rstrip('p')),
                    'ext': 'mp4',
                })
        return {
            'id': video_id,
            'title': moment.get('title'),
            'duration': int_or_none(moment.get('duration')),
            'thumbnail': url_or_none(moment.get('posterUrl')),
            'age_limit': 18,
            'formats': formats,
        }


class AscentClipIE(InfoExtractor):
    IE_NAME = 'ascent:clip'
    _VALID_URL = r'https?://app\.ascent\.gg/clips/(?P<id>\w+)'

    def _real_extract(self, url):
        clip_id = self._match_id(url)
        # The share page is an app shell; its public API hands out a signed mp4 link.
        data = self._download_json(f'https://api.ascent.cliffside.gg/v2/clips/{clip_id}', clip_id)
        return {
            'id': clip_id,
            'title': traverse_obj(data, ('clipItem', 'title', {str})) or clip_id,
            'url': data['videoUrl'],
            'ext': 'mp4',
            'duration': traverse_obj(data, ('clipItem', 'durationSeconds', {int_or_none})),
            'thumbnail': url_or_none(data.get('thumbnailUrl')),
        }


# yt-dlp 2026.12.06 cannot read xHamster's new format-link cipher; this is yt-dlp PR #18213,
# and it switches itself off once yt-dlp ships a fix (the old _decipher_hex_string goes away).
if hasattr(XHamsterIE, '_decipher_hex_string'):
    _M32 = 0xFFFFFFFF
    _TABLE = 'mK5kEwoGMevnTQcqLdYz-jt394J6xy_10hSIPAROBW8lCUrZiHVDp2gNufsbX7aF'
    _KEY = 1237489019
    _ORDER = [4, 5, 1, 0, 2, 3]

    def _imul(a, b):
        return (a * b) & _M32

    def _rotl(x, n):
        n %= 32
        return ((x << n) | (x >> (32 - n))) & _M32

    def _xh_bytes(algo_id, s):
        while True:
            if algo_id == 0:
                s = (s + 0x8164d35d) & _M32
                e = _imul(s ^ (s >> 15), 0x37c82373)
                e = _imul(e ^ (e >> 13), 0x0a4955d1)
                out = e ^ (e >> 16)
            elif algo_id == 1:
                s = (_imul(s, 0xc2569a5d) + 0x0299b133) & _M32
                out = (s ^ (s >> 17)) >> (((s >> 28) + 8) % 32)
            elif algo_id == 2:
                s = (s + 0x697d0bb7) & _M32
                e = (s ^ (s << 7)) & _M32
                out = _imul(e ^ (e >> 11), 0xfb43a483) >> 19
            elif algo_id == 3:
                s = (s + 0xe5939839) & _M32
                e = ((_rotl(s, 11) ^ s) + 0x2965c351) & _M32
                out = _imul(e ^ (e >> 12), 0x0228ce65) >> 21
            elif algo_id == 4:
                s = (_imul(s, 0xaadad1e9) + 0xec5e86a1) & _M32
                out = _rotl(s ^ (s >> 13), 32 - (s >> 27))
            else:
                s = (s + 0xa645b893) & _M32
                e = _imul(s, 0x6a077c9d)
                e = _imul(e ^ (e >> 16), 0xd6ea4269)
                out = ((e ^ (e >> 12)) + (s >> 7)) >> 8
            yield out & 0xFF

    class _XHamsterCipherIE(XHamsterIE, plugin_name='gronka'):
        def _decipher_format_url(self, format_url, format_id):
            data = b''.join(
                decode_base_n(group.ljust(4, _TABLE[0]), 64, _TABLE).to_bytes(3, 'big')[:len(group) - 1]
                for group in (format_url[i:i + 4] for i in range(0, len(format_url), 4)))
            if len(data) <= 4:
                self.write_debug(f'Skipping format "{format_id}": no cipher token')
                return None
            seed = int.from_bytes(data[-4:], byteorder='little') ^ _KEY
            algo_id = _ORDER[(_imul(seed, 0xe8980ba3) >> 16) % 6]
            gen = _xh_bytes(algo_id, (seed + _KEY) & _M32)
            try:
                url = url_or_none(bytes(b ^ next(gen) for b in data[:-4])[:-1].decode())
            except UnicodeDecodeError:
                url = None
            if not url:
                self.report_warning(f'Skipping format "{format_id}": invalid ciphertext')
            return url
