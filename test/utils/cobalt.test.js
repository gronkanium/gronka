import { describe, test } from 'bun:test';
import assert from 'node:assert';
import {
  isSocialMediaUrl,
  normalizeFilenameForContentType,
  normalizeSocialMediaUrlForCobalt,
  resolveContentType,
} from '../../src/utils/cobalt.js';
import { canonicalizeMirrorUrl } from '../../src/utils/mirror-links.js';
import { isInstagramPostUrl } from '../../src/utils/instagram.js';
import { isRedditPostUrl } from '../../src/utils/reddit.js';
import { describeCause, rootCause } from '../../src/utils/errors.js';
import axios from 'axios';
import { Readable } from 'node:stream';
import { withJobDir } from '../../src/utils/media-file.js';

describe('cobalt utilities', () => {
  test('normalizes a filename when Cobalt labels MP4 bytes as GIF', () => {
    assert.strictEqual(
      normalizeFilenameForContentType('twitter_2098435345444696492.gif', 'video/mp4'),
      'twitter_2098435345444696492.mp4'
    );
  });

  test('a GIF tunnel with no content-type header is not called an mp4', () => {
    // cobalt's tunnel sends Content-Disposition but no Content-Type; the old 'video/mp4'
    // default made /convert reject real x.com GIFs as "not a valid video format"
    const gif = Buffer.concat([Buffer.from('GIF89a'), Buffer.alloc(16)]);
    assert.strictEqual(
      resolveContentType(undefined, 'twitter_2098630767832416523.gif', gif),
      'image/gif'
    );
  });

  test('magic bytes beat a misleading .gif filename', () => {
    const mp4 = Buffer.concat([Buffer.alloc(4), Buffer.from('ftyp'), Buffer.alloc(16)]);
    assert.strictEqual(resolveContentType(undefined, 'twitter_123.gif', mp4), 'video/mp4');
  });

  test('an audio tunnel with no content-type header is labelled as audio', () => {
    const m4a = Buffer.concat([Buffer.alloc(4), Buffer.from('ftypM4A '), Buffer.alloc(16)]);
    assert.strictEqual(
      resolveContentType(undefined, 'track.mp3', Buffer.from('ID3')),
      'audio/mpeg'
    );
    assert.strictEqual(resolveContentType(undefined, 'track.m4a', m4a), 'audio/mp4');
  });

  test('a content-type the server actually sent is left alone', () => {
    const gif = Buffer.concat([Buffer.from('GIF89a'), Buffer.alloc(16)]);
    assert.strictEqual(resolveContentType('video/webm', 'clip.webm', gif), 'video/webm');
  });

  test('isSocialMediaUrl recognizes x.com URLs', () => {
    assert.strictEqual(isSocialMediaUrl('https://x.com/user/status/1234567890'), true);
  });

  test('normalizeSocialMediaUrlForCobalt strips X share params from status URLs', () => {
    const input = 'https://x.com/neetyboyfriend/status/2044473679753425120?s=46&t=test#fragment';
    const normalized = normalizeSocialMediaUrlForCobalt(input);

    assert.strictEqual(normalized, 'https://twitter.com/neetyboyfriend/status/2044473679753425120');
    for (const host of ['www.x.com', 'mobile.x.com', 'mobile.twitter.com']) {
      assert.strictEqual(
        normalizeSocialMediaUrlForCobalt(`https://${host}/a/status/1?s=20`),
        'https://twitter.com/a/status/1'
      );
    }
  });

  test('a TikTok story share link fits cobalt 1 KB request body', () => {
    const story =
      'https://www.tiktok.com/@ricksbuttkisser/video/7703318871520054541?_d=secCgYIASAHKAESPgo8&aweme_type=40&story_type=1&ug_photo_idx=0&' +
      `checksum=${'9'.repeat(64)}&share_link_id=${'a'.repeat(900)}`;
    const normalized = normalizeSocialMediaUrlForCobalt(story);

    assert.strictEqual(
      normalized,
      'https://www.tiktok.com/@ricksbuttkisser/video/7703318871520054541'
    );
  });

  test('normalizeSocialMediaUrlForCobalt preserves non-tracking params', () => {
    const input = 'https://twitter.com/user/status/1234567890?lang=en&s=46';
    const normalized = normalizeSocialMediaUrlForCobalt(input);

    assert.strictEqual(normalized, 'https://twitter.com/user/status/1234567890?lang=en');
  });

  const X_MIRROR_HOSTS = [
    'fxtwitter.com',
    'fixupx.com',
    'twittpr.com',
    'pxtwitter.com',
    'vxtwitter.com',
    'fixvx.com',
    'cunnyx.com',
    'girlcockx.com',
    'gubbyx.com',
    'stupidpenisx.com',
    'pawbsx.com',
  ];

  test('isSocialMediaUrl recognizes embed-fixer mirror URLs', () => {
    for (const host of X_MIRROR_HOSTS) {
      assert.strictEqual(isSocialMediaUrl(`https://${host}/user/status/1234567890`), true);
      assert.strictEqual(isSocialMediaUrl(`https://www.${host}/user/status/1234567890`), true);
    }
    assert.strictEqual(
      isSocialMediaUrl('https://fxbsky.app/profile/user.bsky.social/post/abc'),
      true
    );
    assert.strictEqual(
      isSocialMediaUrl('https://bsky.app/profile/user.bsky.social/post/abc'),
      true
    );
  });

  test('normalizeSocialMediaUrlForCobalt rewrites X mirror status URLs to twitter.com', () => {
    for (const host of X_MIRROR_HOSTS) {
      const normalized = normalizeSocialMediaUrlForCobalt(
        `https://${host}/user/status/1234567890?s=46`
      );
      assert.strictEqual(normalized, 'https://twitter.com/user/status/1234567890');

      const normalizedWww = normalizeSocialMediaUrlForCobalt(
        `https://www.${host}/user/status/1234567890`
      );
      assert.strictEqual(normalizedWww, 'https://twitter.com/user/status/1234567890');
    }
  });

  test('normalizeSocialMediaUrlForCobalt rewrites mirror hosts even for non-status paths', () => {
    const input = 'https://cunnyx.com/user/status/1234567890/photo/1';
    const normalized = normalizeSocialMediaUrlForCobalt(input);

    assert.strictEqual(normalized, 'https://twitter.com/user/status/1234567890/photo/1');
  });

  test('normalizeSocialMediaUrlForCobalt rewrites fxbsky.app to bsky.app', () => {
    const input = 'https://fxbsky.app/profile/user.bsky.social/post/3kabc123';
    const normalized = normalizeSocialMediaUrlForCobalt(input);

    assert.strictEqual(normalized, 'https://bsky.app/profile/user.bsky.social/post/3kabc123');
  });

  test('isSocialMediaUrl rejects pinterest URLs (intentionally unsupported)', () => {
    // Pinterest downloading is dead end-to-end (Cobalt returns empty; yt-dlp's extractor has
    // been broken since ~2025-06). Removed from the supported list so users get an honest
    // "unsupported platform" message instead of a misleading "deleted/private" error.
    assert.strictEqual(isSocialMediaUrl('https://www.pinterest.com/pin/10203885745577880/'), false);
    assert.strictEqual(isSocialMediaUrl('https://pinterest.com/pin/10203885745577880/'), false);
    assert.strictEqual(isSocialMediaUrl('https://pin.it/abc123'), false);
  });

  test('isSocialMediaUrl recognizes twitch clip URLs', () => {
    assert.strictEqual(isSocialMediaUrl('https://clips.twitch.tv/SomeClipSlug'), true);
    assert.strictEqual(
      isSocialMediaUrl('https://www.twitch.tv/somechannel/clip/SomeClipSlug'),
      true
    );
  });

  test('isSocialMediaUrl recognizes additional cobalt platforms', () => {
    assert.strictEqual(isSocialMediaUrl('https://soundcloud.com/artist/track'), true);
    assert.strictEqual(isSocialMediaUrl('https://on.soundcloud.com/abc123'), true);
    assert.strictEqual(isSocialMediaUrl('https://someblog.tumblr.com/post/123/slug'), true);
    assert.strictEqual(isSocialMediaUrl('https://streamable.com/abc12'), true);
    assert.strictEqual(isSocialMediaUrl('https://www.dailymotion.com/video/x123abc'), true);
    assert.strictEqual(isSocialMediaUrl('https://dai.ly/x123abc'), true);
    assert.strictEqual(isSocialMediaUrl('https://t.snapchat.com/abc123'), true);
  });

  test('isSocialMediaUrl rejects removed/unsupported threads URLs', () => {
    assert.strictEqual(isSocialMediaUrl('https://www.threads.net/@user/post/abc'), false);
  });

  test('normalizeSocialMediaUrlForCobalt leaves unrelated URLs unchanged', () => {
    const input = 'https://reddit.com/r/test/comments/abc123/example';
    const normalized = normalizeSocialMediaUrlForCobalt(input);

    assert.strictEqual(normalized, input);
  });

  describe('canonicalizeMirrorUrl', () => {
    test('routes tt.site short links to TikTok with their path and query intact', () => {
      for (const host of ['tt.site', 'www.tt.site']) {
        const url = `https://${host}/t/short123/?a=1`;
        assert.strictEqual(isSocialMediaUrl(url), true);
        assert.strictEqual(canonicalizeMirrorUrl(url), 'https://tiktok.com/t/short123/?a=1');
        assert.strictEqual(
          normalizeSocialMediaUrlForCobalt(url),
          'https://tiktok.com/t/short123/?a=1'
        );
      }
      const lookalike = 'https://tt.site.evil.example/t/short123/';
      assert.strictEqual(isSocialMediaUrl(lookalike), false);
      assert.strictEqual(canonicalizeMirrorUrl(lookalike), lookalike);
    });

    test('routes a privacy-enhanced youtube embed to youtube', () => {
      assert.strictEqual(
        canonicalizeMirrorUrl('https://www.youtube-nocookie.com/embed/jNQXAC9IVRw?start=3'),
        'https://youtube.com/embed/jNQXAC9IVRw?start=3'
      );
    });

    test('reads a bare v.redd.it link as its manifest, and leaves its file links alone', () => {
      const manifest = 'https://v.redd.it/6a6zm5ormr8i1/HLSPlaylist.m3u8';
      for (const url of [
        'https://v.redd.it/6a6zm5ormr8i1',
        'http://v.redd.it/6a6zm5ormr8i1/?a=1',
      ]) {
        assert.strictEqual(canonicalizeMirrorUrl(url), manifest);
      }
      for (const url of [`${manifest}?a=1&v=1`, 'https://v.redd.it/abc/DASH_720.mp4']) {
        assert.strictEqual(canonicalizeMirrorUrl(url), url);
      }
    });

    test('drops the d. direct-file prefix on mirrors', () => {
      assert.strictEqual(
        canonicalizeMirrorUrl('https://d.tiktokez.com/@a/video/7660684575982603550'),
        'https://tiktok.com/@a/video/7660684575982603550'
      );
      assert.strictEqual(
        canonicalizeMirrorUrl('https://d.vxtwitter.com/a/status/1'),
        'https://twitter.com/a/status/1'
      );
      assert.strictEqual(
        canonicalizeMirrorUrl('https://d.example.com/x'),
        'https://d.example.com/x'
      );
    });

    test('keeps the vm./vt. share prefix on TikTok mirrors', () => {
      const url = 'https://vm.kktiktok.com/ZGdC5ErUk/';
      assert.strictEqual(isSocialMediaUrl(url), true);
      assert.strictEqual(canonicalizeMirrorUrl(url), 'https://vm.tiktok.com/ZGdC5ErUk/');
      assert.strictEqual(
        canonicalizeMirrorUrl('https://vt.vxtiktok.com/ZS1/'),
        'https://vt.tiktok.com/ZS1/'
      );
      assert.strictEqual(
        canonicalizeMirrorUrl('https://vm.kkinstagram.com/x/'),
        'https://vm.kkinstagram.com/x/'
      );
    });

    test('rewrites each verified mirror to its canonical host, path intact', () => {
      const cases = [
        ['https://kkinstagram.com/reel/DcjrASIDZfX', 'https://instagram.com/reel/DcjrASIDZfX'],
        [
          'https://www.kkkinstagram.com/reel/Dd4uUdLDPuu/',
          'https://instagram.com/reel/Dd4uUdLDPuu/',
        ],
        ['https://eeinstagram.com/p/DbYuey/', 'https://instagram.com/p/DbYuey/'],
        [
          'https://rxddit.com/r/videos/comments/1vk/x/',
          'https://reddit.com/r/videos/comments/1vk/x/',
        ],
        [
          'https://vxreddit.com/r/pics/comments/abc/y/',
          'https://reddit.com/r/pics/comments/abc/y/',
        ],
        [
          'https://tnktok.com/@u/video/7678109247363730706',
          'https://tiktok.com/@u/video/7678109247363730706',
        ],
        ['https://tfxktok.com/@u/video/123', 'https://tiktok.com/@u/video/123'],
        ['https://koutube.com/shorts/pHCDrGukqPI', 'https://youtube.com/shorts/pHCDrGukqPI'],
        ['https://koutu.be/dQw4w9WgXcQ', 'https://youtu.be/dQw4w9WgXcQ'],
        ['https://xcancel.com/jack/status/20', 'https://twitter.com/jack/status/20'],
        ['https://fxig.seria.moe/p/CPESdZpl7MD/', 'https://instagram.com/p/CPESdZpl7MD/'],
        [
          'https://www.tpmblr.com/staff/808359876436852736',
          'https://tumblr.com/staff/808359876436852736',
        ],
        [
          'https://pinterestez.com/pin/144467100516777301/',
          'https://pinterest.com/pin/144467100516777301/',
        ],
        [
          'https://www.vxinstagram.com/reel/DdrMVSqvK_G/',
          'https://instagram.com/reel/DdrMVSqvK_G/',
        ],
        ['https://zzinstagram.com/reels/DdhWMc7P1tz/', 'https://instagram.com/reels/DdhWMc7P1tz/'],
        [
          'https://chudx.com/u/status/2102217204704186400',
          'https://twitter.com/u/status/2102217204704186400',
        ],
      ];
      for (const [input, expected] of cases) {
        assert.strictEqual(canonicalizeMirrorUrl(input), expected);
      }
    });

    test('strips a www. prefix on the mirror host', () => {
      assert.strictEqual(
        canonicalizeMirrorUrl('https://www.eeinstagram.com/p/AbC/'),
        'https://instagram.com/p/AbC/'
      );
    });

    test('lands Instagram mirrors on the Instagram extractor, not cobalt', () => {
      assert.strictEqual(isInstagramPostUrl('https://kkinstagram.com/reel/DcjrASIDZfX'), false);
      assert.strictEqual(
        isInstagramPostUrl(canonicalizeMirrorUrl('https://kkinstagram.com/reel/DcjrASIDZfX')),
        true
      );
    });

    test('leaves canonical and unrelated URLs untouched', () => {
      const untouched = [
        'https://instagram.com/reel/DcjrASIDZfX',
        'https://example.com/a.mp4',
        'not-a-url',
        '',
      ];
      for (const input of untouched) {
        assert.strictEqual(canonicalizeMirrorUrl(input), input);
      }
    });

    test('maps giphy pages to their gif and leaves other giphy links alone', () => {
      const cases = [
        [
          'https://giphy.com/gifs/cat-working-JIX9t2j0ZTN9S',
          'https://i.giphy.com/JIX9t2j0ZTN9S.gif',
        ],
        ['https://www.giphy.com/gifs/JIX9t2j0ZTN9S', 'https://i.giphy.com/JIX9t2j0ZTN9S.gif'],
        ['https://giphy.com/stickers/wave-hi-abc123XYZ/', 'https://i.giphy.com/abc123XYZ.gif'],
        ['https://giphy.com/explore/cat', 'https://giphy.com/explore/cat'],
        ['https://giphy.com.evil.example/gifs/x-abc', 'https://giphy.com.evil.example/gifs/x-abc'],
      ];
      for (const [input, expected] of cases) {
        assert.strictEqual(canonicalizeMirrorUrl(input), expected);
      }
    });

    test('moves hentai haven links to the .xxx watch page, a series to its first episode', () => {
      const cases = [
        ['https://Hentaihaven.com/overflow', 'https://hentaihaven.xxx/watch/overflow/episode-1/'],
        [
          'https://hentaihaven.com/video/overflow/episode-3/',
          'https://hentaihaven.xxx/watch/overflow/episode-3/',
        ],
        [
          'https://hentaihaven.xxx/watch/overflow/episode-2',
          'https://hentaihaven.xxx/watch/overflow/episode-2/',
        ],
        ['https://hentaihaven.xxx/', 'https://hentaihaven.xxx/'],
        ['https://hentaihaven.xxx/search/a/b', 'https://hentaihaven.xxx/search/a/b'],
      ];
      for (const [input, expected] of cases) {
        assert.strictEqual(canonicalizeMirrorUrl(input), expected);
      }
    });

    test('maps redd.it and /gallery/ links to the post they name', () => {
      const post = 'https://www.reddit.com/comments/1ipfhdw';
      for (const input of [
        'https://redd.it/1ipfhdw',
        'https://www.reddit.com/gallery/1ipfhdw?utm_source=share',
        'https://rxddit.com/gallery/1ipfhdw/',
      ]) {
        assert.strictEqual(canonicalizeMirrorUrl(input), post);
        assert.strictEqual(isRedditPostUrl(canonicalizeMirrorUrl(input)), true);
      }
      const image = 'https://i.redd.it/svkhd26e05je1.png';
      assert.strictEqual(canonicalizeMirrorUrl(image), image);
    });

    test('preserves the query string', () => {
      assert.strictEqual(
        canonicalizeMirrorUrl('https://kkinstagram.com/p/AbC/?img_index=2'),
        'https://instagram.com/p/AbC/?img_index=2'
      );
    });
  });
});

test('picker files go through the ssrf guard, the cobalt tunnel does not', async () => {
  const { downloadFromSocialMedia } = await import('../../src/utils/cobalt.js');
  const originalGet = axios.get;
  const guarded = {};
  axios.get = async (url, options) => {
    guarded[url] = Boolean(options.lookup);
    return { data: Readable.from([Buffer.from('GIF89a-and-some-bytes')]), headers: {} };
  };
  try {
    const picker = {
      status: 'picker',
      picker: [
        { type: 'photo', url: 'https://pbs.twimg.com/media/a.jpg' },
        { type: 'video', url: 'http://cobalt:9000/tunnel?id=b' },
      ],
    };
    await withJobDir(() =>
      downloadFromSocialMedia('http://cobalt:9000', 'https://x.com/a/status/1', picker)
    );
    assert.deepStrictEqual(guarded, {
      'https://pbs.twimg.com/media/a.jpg': true,
      'http://cobalt:9000/tunnel?id=b': false,
    });
  } finally {
    axios.get = originalGet;
  }
});

test('a cover image cobalt returns for an Instagram reel counts as a miss', async () => {
  const { downloadFromSocialMedia } = await import('../../src/utils/cobalt.js');
  const cover = { status: 'tunnel', url: 'http://cobalt:9000/tunnel?id=x', filename: 'a.jpg' };
  for (const url of [
    'https://www.instagram.com/reel/De6r82TCaVC/?cplk=MWV6NnI1bGQxbnp5',
    'https://instagram.com/user/reels/De6r82TCaVC/',
    'https://www.instagram.com/tv/De6r82TCaVC/',
  ]) {
    await assert.rejects(downloadFromSocialMedia(null, url, cover), error =>
      /only its cover image/.test(describeCause(rootCause(error)))
    );
  }
});

test('repairUrl drops the stray scheme cobalt puts on streamable links', async () => {
  const { repairUrl } = await import('../../src/utils/cobalt.js');
  const clean = 'https://cdn-cf-west.streamable.com/video/x.mp4?Expires=1';
  assert.strictEqual(repairUrl(`https:${clean}`), clean);
  assert.strictEqual(repairUrl(clean), clean);
  assert.strictEqual(repairUrl(undefined), undefined);
});
