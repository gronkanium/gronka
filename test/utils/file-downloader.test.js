import { test, describe, spyOn } from 'bun:test';
import assert from 'node:assert';
import {
  parseTenorUrl,
  isDirectMediaUrl,
  isMediaResponse,
  downloadDirectMedia,
  downloadFileFromUrl,
  clipDirectVideo,
} from '../../src/utils/file-downloader.js';
import axios from 'axios';
import { Readable } from 'node:stream';
import { withJobDir } from '../../src/utils/media-file.js';
import { ENGINES } from '../../src/core/sources.js';
import { setSetting } from '../../src/utils/database/settings-pg.js';
import { SETTINGS } from '../../src/utils/settings.js';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';

describe('source-specific file downloads', () => {
  test('an mp4 served as application/mp4 is a video, named and typed as one', async () => {
    const originalGet = axios.get;
    axios.get = async () => ({
      data: Readable.from([Buffer.from('\x00\x00\x00\x20ftypisom')]),
      headers: { 'content-type': 'application/mp4' },
    });
    try {
      const file = await withJobDir(() => downloadDirectMedia('https://files.example/clip'));
      assert.strictEqual(file.contentType, 'video/mp4');
      assert.strictEqual(file.filename, 'clip.mp4');
    } finally {
      axios.get = originalGet;
    }
  });

  test('Rule34 CDN files use the site referer and retain guarded requests', async () => {
    const originalGet = axios.get;
    const calls = [];
    axios.get = async (url, options) => {
      calls.push({ url, options });
      const body =
        options.headers.Referer === 'https://rule34.xxx/'
          ? Buffer.from('\x00\x00\x00\x20ftypisom')
          : Buffer.from('<html>hotlink blocked</html>');
      return {
        data: Readable.from([body]),
        headers: { 'content-type': body[0] === 0 ? 'video/mp4' : 'text/html' },
      };
    };
    try {
      await withJobDir(async () => {
        const file = await downloadDirectMedia(
          'https://ahri2mp4.rule34.xxx//images/2968/test.mp4?14061804'
        );
        assert.strictEqual(file.contentType, 'video/mp4');
        assert.ok(file.size > 0);
        await downloadFileFromUrl('https://rule34.xxx.evil.example/test.mp4');
      });
      assert.strictEqual(calls[0].options.headers.Referer, 'https://rule34.xxx/');
      assert.strictEqual(typeof calls[0].options.lookup, 'function');
      assert.strictEqual(typeof calls[0].options.beforeRedirect, 'function');
      assert.strictEqual(calls[1].options.headers.Referer, 'https://discord.com/');
    } finally {
      axios.get = originalGet;
    }
  });

  test('X videos download even though video.twimg.com 403s a discord referer', async () => {
    const originalGet = axios.get;
    axios.get = async (url, options) => {
      if (options.headers.Referer === 'https://discord.com/') {
        throw Object.assign(new Error('Request failed with status code 403'), {
          response: { status: 403 },
        });
      }
      return {
        data: Readable.from([Buffer.from('\x00\x00\x00\x20ftypisom')]),
        headers: { 'content-type': 'video/mp4' },
      };
    };
    try {
      await withJobDir(async () => {
        const file = await downloadFileFromUrl(
          'https://video.twimg.com/tweet_video/GtRxrEoaAAAz-AI.mp4'
        );
        assert.strictEqual(file.contentType, 'video/mp4');
      });
    } finally {
      axios.get = originalGet;
    }
  });

  test('a stalled or 5xx download is tried once more before failing', async () => {
    const originalGet = axios.get;
    const stalls = [
      Object.assign(new Error('timeout of 60000ms exceeded'), { code: 'ECONNABORTED' }),
      Object.assign(new Error('bad gateway'), { response: { status: 504 } }),
    ];
    let calls = 0;
    axios.get = async () => {
      if (calls++ % 2 === 0) throw stalls.shift();
      return {
        data: Readable.from([Buffer.from('\x00\x00\x00\x20ftypisom')]),
        headers: { 'content-type': 'video/mp4' },
      };
    };
    try {
      await withJobDir(async () => {
        assert.ok((await downloadFileFromUrl('https://cdn.medal.tv/mediac/a.mp4')).size > 0);
        assert.ok(
          (await downloadFileFromUrl('https://cdn.discordapp.com/attachments/1/2/b.mp4')).size > 0
        );
      });
      assert.strictEqual(calls, 4);
    } finally {
      axios.get = originalGet;
    }
  });

  test('a file whose link has no extension is named from its content type', async () => {
    const originalGet = axios.get;
    axios.get = async () => ({
      data: Readable.from([Buffer.from('RIFF\x00\x00\x00\x00WEBPVP8 ')]),
      headers: { 'content-type': 'image/webp' },
    });
    try {
      await withJobDir(async () => {
        const file = await downloadDirectMedia('https://pbs.twimg.com/media/HTaV?format=webp');
        assert.strictEqual(file.filename, 'HTaV.webp');
        assert.ok(file.path.endsWith('.webp'));
      });
    } finally {
      axios.get = originalGet;
    }
  });

  test('a page instead of a file says what came back', async () => {
    const originalGet = axios.get;
    axios.get = async () => ({
      data: Readable.from([Buffer.from('<html>sign in</html>')]),
      headers: { 'content-type': 'text/html; charset=utf-8' },
    });
    try {
      await withJobDir(async () => {
        await assert.rejects(downloadDirectMedia('https://example.com/a.mp4'), error => {
          assert.strictEqual(
            error.message,
            'that link does not point to a video, image or audio file.'
          );
          assert.strictEqual(error.cause?.message, 'example.com answered text/html; charset=utf-8');
          return true;
        });
      });
    } finally {
      axios.get = originalGet;
    }
  });

  test('Jumpshare downloads the original file instead of its share-page HTML', async () => {
    const originalGet = axios.get;
    const share = 'https://jumpshare.com/s/file123AbC';
    const media = 'https://cdn.jumpshare.com/download/original?token=1&key=2';
    const html = `<a class="download" data-id="file123AbC" data-link="${media.replace('&', '&amp;')}">Download</a>`;
    const calls = [];
    axios.get = async (url, options) => {
      calls.push(url);
      assert.strictEqual(typeof options.lookup, 'function');
      assert.strictEqual(typeof options.beforeRedirect, 'function');
      if (url === share) {
        return {
          data: options.responseType === 'text' ? html : Readable.from([html]),
          headers: { 'content-type': 'text/html' },
        };
      }
      assert.strictEqual(url, media);
      return {
        data: Readable.from([Buffer.from('\x00\x00\x00\x20ftypisom')]),
        headers: {
          'content-type': 'video/mp4',
          'content-disposition': 'attachment; filename="84754.mp4"',
        },
      };
    };
    try {
      await withJobDir(async () => {
        const file = await ENGINES.jumpshare.extract(share, { client: null });
        assert.strictEqual(file.contentType, 'video/mp4');
        assert.strictEqual(file.filename, '84754.mp4');
      });
      assert.deepStrictEqual(calls, [share, media]);
    } finally {
      axios.get = originalGet;
    }
  });
});

describe('file downloader utilities', () => {
  describe('oversize downloads report the size cap, not "unavailable"', () => {
    const throwMaxContentLength = async () => ({
      data: Readable.from([]),
      headers: { 'content-length': String(1e12) },
    });

    test('a declared size over the cap surfaces the size message', async () => {
      const originalGet = axios.get;
      axios.get = throwMaxContentLength;
      try {
        await assert.rejects(
          () => downloadFileFromUrl('https://example.com/huge.mp4'),
          error => {
            assert.strictEqual(error.code, 'TOO_LARGE');
            assert.match(error.message, /over the \d+MB limit/);
            return true;
          }
        );
      } finally {
        axios.get = originalGet;
      }
    });

    test('a direct link follows the webui size limit, streamed or declared', async () => {
      const originalGet = axios.get;
      await setSetting('max_video_size_mb', '1');
      try {
        for (const headers of [{ 'content-length': String(2 * 2 ** 20) }, {}]) {
          axios.get = async () => ({
            data: Readable.from([Buffer.alloc(2 ** 20), Buffer.alloc(2 ** 20)]),
            headers,
          });
          const error = await withJobDir(() =>
            downloadFileFromUrl('https://example.com/a.mp4')
          ).catch(e => e);
          assert.strictEqual(error.code, 'TOO_LARGE');
          assert.match(error.message, /over the 1MB limit/);
        }
      } finally {
        axios.get = originalGet;
        await setSetting('max_video_size_mb', SETTINGS.max_video_size_mb.default);
      }
    });

    test('a clip of a file over the cap is cut from the link instead of refused', async () => {
      const originalGet = axios.get;
      axios.get = throwMaxContentLength;
      try {
        const error = await withJobDir(() =>
          ENGINES.direct.extract('https://files.invalid/episode.mp4', {
            startTime: 2,
            duration: 2,
          })
        ).catch(caught => caught);
        assert.strictEqual(error.message, 'could not cut that part out of this file.');
        assert.match(String(error.cause?.message), /trimming failed/i);
      } finally {
        axios.get = originalGet;
      }
    });

    test('the clip reads only the asked-for part of the link', async () => {
      const dir = mkdtempSync(path.join(os.tmpdir(), 'clip-'));
      const source = path.join(dir, 'episode.mp4');
      execFileSync('ffmpeg', [
        ...['-v', 'error', '-f', 'lavfi', '-i', 'testsrc=d=6:s=64x64:r=10'],
        ...['-pix_fmt', 'yuv420p', source],
      ]);
      const server = Bun.serve({ port: 0, fetch: () => new Response(Bun.file(source)) });
      try {
        const url = `http://127.0.0.1:${server.port}/episode.mp4`;
        const file = await withJobDir(async () => {
          const clip = await clipDirectVideo(url, { startTime: 2, duration: 2 });
          const seconds = execFileSync('ffprobe', [
            ...['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', clip.path],
          ]);
          return { ...clip, seconds: Number(String(seconds).trim()) };
        });
        assert.ok(file.trimmed);
        assert.strictEqual(file.filename, 'episode.mp4');
        assert.ok(Math.abs(file.seconds - 2) < 0.5, `clip is ${file.seconds}s`);
      } finally {
        server.stop(true);
        rmSync(dir, { recursive: true, force: true });
      }
    });

    test('a genuine fetch failure still reports as a failed download', async () => {
      const originalGet = axios.get;
      axios.get = async () => {
        throw new Error('getaddrinfo ENOTFOUND example.com');
      };
      try {
        await assert.rejects(
          () => downloadFileFromUrl('https://example.com/missing.gif'),
          error => {
            assert.match(error.message, /failed to download the file/);
            return true;
          }
        );
      } finally {
        axios.get = originalGet;
      }
    });
  });

  test('dead, forbidden and stalled file links each get one curated answer with the cause kept', async () => {
    const originalGet = axios.get;
    const cases = [
      [{ response: { status: 410 } }, 'FILE_NOT_FOUND'],
      [{ response: { status: 401 } }, 'FILE_FORBIDDEN'],
      [{ code: 'ETIMEDOUT' }, 'TIMED_OUT'],
    ];
    try {
      for (const [failure, code] of cases) {
        axios.get = async () => {
          throw Object.assign(new Error('upstream'), failure);
        };
        await assert.rejects(
          () => downloadFileFromUrl('https://example.com/a.mp4'),
          error =>
            error.code === code &&
            !/url/i.test(error.message) &&
            error.cause?.message === 'upstream'
        );
      }
    } finally {
      axios.get = originalGet;
    }
  });

  describe('parseTenorUrl', () => {
    test('extracts GIF URL from store-cache JSON', async () => {
      const tenorUrl = 'https://tenor.com/view/test-gif-1234567890';
      const mockGifUrl = 'https://media.tenor.com/images/test.gif';

      // Mock axios.get to return HTML with store-cache JSON
      const originalGet = axios.get;
      axios.get = async () => {
        return {
          data: `<html><head><script id="store-cache">${JSON.stringify({
            gifs: {
              byId: {
                1234567890: {
                  results: [
                    {
                      media_formats: {
                        gif: {
                          url: mockGifUrl,
                        },
                      },
                    },
                  ],
                },
              },
            },
          })}</script></head></html>`,
        };
      };

      try {
        const result = await parseTenorUrl(tenorUrl);
        assert.strictEqual(result, mockGifUrl);
      } finally {
        axios.get = originalGet;
      }
    });

    test('extracts GIF URL from og:image meta tag', async () => {
      const tenorUrl = 'https://tenor.com/view/test-gif-1234567890';
      const mockGifUrl = 'https://media.tenor.com/images/test.gif';

      const originalGet = axios.get;
      axios.get = async () => {
        return {
          data: `<html><head><meta property="og:image" content="${mockGifUrl}"></head></html>`,
        };
      };

      try {
        const result = await parseTenorUrl(tenorUrl);
        assert.strictEqual(result, mockGifUrl);
      } finally {
        axios.get = originalGet;
      }
    });

    test('falls back to direct URL pattern when parsing fails', async () => {
      const tenorUrl = 'https://tenor.com/view/test-gif-1234567890';
      const expectedUrl = 'https://c.tenor.com/1234567890/tenor.gif';

      const originalGet = axios.get;
      axios.get = async () => {
        return {
          data: '<html><head></head></html>', // No GIF data in HTML
        };
      };

      try {
        const result = await parseTenorUrl(tenorUrl);
        assert.strictEqual(result, expectedUrl);
      } finally {
        axios.get = originalGet;
      }
    });

    test('falls back to direct URL pattern on network error', async () => {
      const tenorUrl = 'https://tenor.com/view/test-gif-1234567890';
      const expectedUrl = 'https://c.tenor.com/1234567890/tenor.gif';

      const originalGet = axios.get;
      axios.get = async () => {
        throw new Error('Network error');
      };

      try {
        const result = await parseTenorUrl(tenorUrl);
        assert.strictEqual(result, expectedUrl);
      } finally {
        axios.get = originalGet;
      }
    });

    test('extracts GIF URL from JSON-LD', async () => {
      const tenorUrl = 'https://tenor.com/view/test-gif-1234567890';
      const mockGifUrl = 'https://media.tenor.com/images/test.gif';

      const originalGet = axios.get;
      axios.get = async () => {
        return {
          data: `<html><head><script type="application/ld+json">${JSON.stringify({
            image: mockGifUrl,
          })}</script></head></html>`,
        };
      };

      try {
        const result = await parseTenorUrl(tenorUrl);
        assert.strictEqual(result, mockGifUrl);
      } finally {
        axios.get = originalGet;
      }
    });

    test('parses localized Tenor pages', async () => {
      const spy = spyOn(axios, 'get').mockResolvedValue({
        data: '<meta property="og:image" content="https://media.tenor.com/abc/tenor.gif">',
      });
      try {
        assert.equal(
          await parseTenorUrl('https://tenor.com/en-GB/view/dance-gif-123'),
          'https://media.tenor.com/abc/tenor.gif'
        );
      } finally {
        spy.mockRestore();
      }
    });

    test('throws error for invalid Tenor URL format', async () => {
      const invalidUrl = 'https://example.com/not-a-tenor-url';

      await assert.rejects(async () => await parseTenorUrl(invalidUrl), {
        name: 'ValidationError',
        message: 'invalid Tenor URL format',
      });
    });

    test('handles Tenor URL with www prefix', async () => {
      const tenorUrl = 'https://www.tenor.com/view/test-gif-1234567890';
      const expectedUrl = 'https://c.tenor.com/1234567890/tenor.gif';

      const originalGet = axios.get;
      axios.get = async () => {
        return {
          data: '<html><head></head></html>',
        };
      };

      try {
        const result = await parseTenorUrl(tenorUrl);
        assert.strictEqual(result, expectedUrl);
      } finally {
        axios.get = originalGet;
      }
    });

    test('handles case-insensitive URL matching', async () => {
      const tenorUrl = 'https://TENOR.com/view/TEST-gif-1234567890';
      const expectedUrl = 'https://c.tenor.com/1234567890/tenor.gif';

      const originalGet = axios.get;
      axios.get = async () => {
        return {
          data: '<html><head></head></html>',
        };
      };

      try {
        const result = await parseTenorUrl(tenorUrl);
        assert.strictEqual(result, expectedUrl);
      } finally {
        axios.get = originalGet;
      }
    });
  });

  describe('isDirectMediaUrl', () => {
    test('accepts the direct media links users actually paste', () => {
      assert.strictEqual(isDirectMediaUrl('https://cdn.gronka.dev/videos/abc.mp4'), true);
      assert.strictEqual(isDirectMediaUrl('https://video.twimg.com/ext_tw/1/vid.mp4'), true);
      assert.strictEqual(isDirectMediaUrl('https://example.com/a.gif'), true);
      assert.strictEqual(isDirectMediaUrl('https://example.com/PHOTO.JPEG'), true);
      assert.strictEqual(isDirectMediaUrl('https://pbs.twimg.com/media/X?format=jpg'), true);
      assert.strictEqual(
        isDirectMediaUrl('https://cdn.discordapp.com/a/1/2/song.mp3.mpeg?ex=1'),
        true
      );
      assert.strictEqual(isDirectMediaUrl('https://example.com/page?format=json'), false);
    });

    test('accepts direct audio files instead of requiring a social-media host', () => {
      for (const ext of ['ogg', 'mp3', 'm4a', 'wav', 'flac']) {
        assert.strictEqual(isDirectMediaUrl(`https://example.com/track.${ext}?download=1`), true);
      }
    });

    test('ignores the query string when reading the extension', () => {
      assert.strictEqual(
        isDirectMediaUrl('https://cdn.discordapp.com/attachments/1/2/f.mp4?ex=a&is=b&hm=c'),
        true
      );
      assert.strictEqual(isDirectMediaUrl('https://pbs.twimg.com/media/Gcth.jpg?name=orig'), true);
    });

    test('rejects pages and extensionless URLs', () => {
      assert.strictEqual(isDirectMediaUrl('https://example.com/page.html'), false);
      assert.strictEqual(isDirectMediaUrl('https://open.spotify.com/track/123'), false);
      assert.strictEqual(isDirectMediaUrl('https://www.google.com/search?q=cats'), false);
      assert.strictEqual(isDirectMediaUrl('https://example.com/video'), false);
      assert.strictEqual(isDirectMediaUrl('not-a-url'), false);
      assert.strictEqual(isDirectMediaUrl(''), false);
    });
  });

  describe('isMediaResponse', () => {
    const gif = Buffer.from('GIF89a' + 'x'.repeat(20));
    const mp4 = Buffer.concat([Buffer.alloc(4), Buffer.from('ftyp'), Buffer.alloc(8)]);
    const png = Buffer.concat([
      Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
      Buffer.alloc(8),
    ]);
    const html = Buffer.from('<!doctype html><html><head>bad</head></html>');

    test('accepts a media content-type', () => {
      assert.strictEqual(isMediaResponse('video/mp4', mp4), true);
      assert.strictEqual(isMediaResponse('image/gif', gif), true);
    });

    test('accepts audio responses and sniffs generic audio downloads', () => {
      assert.strictEqual(isMediaResponse('audio/ogg', Buffer.from('OggS' + 'x'.repeat(20))), true);
      assert.strictEqual(
        isMediaResponse('application/ogg', Buffer.from('OggS' + 'x'.repeat(20))),
        true
      );
      assert.strictEqual(isMediaResponse('application/ogg', html), false);
      for (const signature of ['OggS', 'fLaC', 'ID3']) {
        const bytes = Buffer.from(signature + 'x'.repeat(20));
        assert.strictEqual(isMediaResponse('application/octet-stream', bytes), true);
        assert.strictEqual(isMediaResponse('text/html', bytes), false);
      }
      const wav = Buffer.from('RIFFxxxxWAVE' + 'x'.repeat(20));
      assert.strictEqual(isMediaResponse('application/octet-stream', wav), true);
      const mp3 = Buffer.concat([Buffer.from([0xff, 0xfb, 0x90, 0x00]), Buffer.alloc(20)]);
      assert.strictEqual(isMediaResponse('application/octet-stream', mp3), true);
    });

    test('rejects a non-media content-type even when the bytes look like media', () => {
      assert.strictEqual(isMediaResponse('text/html', gif), false);
      assert.strictEqual(isMediaResponse('application/json', mp4), false);
    });

    test('falls back to magic bytes for generic or absent content-types', () => {
      assert.strictEqual(isMediaResponse('application/octet-stream', gif), true);
      assert.strictEqual(isMediaResponse('application/octet-stream', mp4), true);
      assert.strictEqual(isMediaResponse('application/octet-stream', png), true);
      assert.strictEqual(isMediaResponse('', gif), true);
      assert.strictEqual(isMediaResponse('application/octet-stream', html), false);
    });

    test('rejects a body too short to carry a signature', () => {
      assert.strictEqual(isMediaResponse('', Buffer.alloc(4)), false);
      assert.strictEqual(isMediaResponse('', null), false);
    });
  });
});
