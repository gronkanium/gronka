import { test, describe, beforeAll, afterAll } from 'bun:test';
import assert from 'node:assert';
import fs from 'fs/promises';
import fsSync from 'fs';
import path from 'path';
import os from 'os';
import { mock, spyOn } from 'bun:test';
import axios from 'axios';
import { createFakeInteraction } from '../helpers/fake-interaction.js';
import { mediaFromBytes } from '../helpers/media.js';
import { setSetting, getAlerts } from '../../src/utils/database.js';

// Full-pipeline E2E for the download command. The network boundary (Cobalt / yt-dlp / file
// downloader) is mocked at the module level so these run without any real HTTP, but everything
// else is real: the runMediaCommand lifecycle, URL validation, storage (local disk), database
// (test postgres), hash-based dedup, and, critically, the Discord reply path that the unit
// tests cannot reach.
//
// We drive handleDownloadCommand (the public slash-command entry point) so the test also
// exercises deferral, URL validation, and the social-media-platform check. download.js is
// imported dynamically AFTER the mocks are registered, since mock.module only affects imports
// that resolve after the mock is registered.
//
// `bun test` runs every file in ONE process and mock.module() is process-global, so this file
// must not register its cobalt/ytdlp/file-downloader mocks during the plain test:safe run -
// they would leak into every other file importing those modules. GRONKA_E2E is set only by
// the test:e2e script.
const mocksSupported = process.env.GRONKA_E2E === 'true';

function fakeBuffer(seed, size = 1024) {
  const buf = Buffer.alloc(size);
  for (let i = 0; i < size; i++) {
    buf[i] = (seed + i) & 0xff;
  }
  return buf;
}

let handleDownloadCommand;
let handleDownloadContextMenuCommand;
let runMediaJob;
let acquireMedia;
const fixtures = {};
// What reached the (mocked) R2 bucket: nothing about the user, just the file.
const uploads = [];
const galleryCalls = [];

function ffmpeg(args) {
  const run = Bun.spawnSync(['ffmpeg', '-y', '-v', 'error', ...args]);
  if (run.exitCode !== 0) throw new Error(run.stderr.toString());
}

function probeSeconds(buffer, ext) {
  const file = path.join(os.tmpdir(), `gronka-probe-${process.pid}-${Date.now()}${ext}`);
  fsSync.writeFileSync(file, buffer);
  const run = Bun.spawnSync([
    'ffprobe',
    '-v',
    'error',
    '-show_entries',
    'format=duration',
    '-of',
    'csv=p=0',
    file,
  ]);
  fsSync.rmSync(file, { force: true });
  return Number(run.stdout.toString().trim());
}

if (!mocksSupported) {
  describe('handleDownloadCommand (full-pipeline E2E)', () => {
    test.skip('module mocks are e2e-only (run via bun run test:e2e)', () => {});
  });
} else {
  beforeAll(async () => {
    const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'gronka-e2e-media-'));
    ffmpeg([
      ...['-f', 'lavfi', '-i', 'testsrc=size=64x64:rate=10:duration=6'],
      ...['-c:v', 'libx264', '-pix_fmt', 'yuv420p', `${dir}/clip.mp4`],
    ]);
    ffmpeg(['-f', 'lavfi', '-i', 'testsrc=size=32x32:rate=5:duration=6', `${dir}/anim.gif`]);
    fixtures.mp4 = await fs.readFile(`${dir}/clip.mp4`);
    fixtures.gif = await fs.readFile(`${dir}/anim.gif`);
    await fs.rm(dir, { recursive: true, force: true });
    const media = (buffer, contentType, filename) =>
      mediaFromBytes(buffer, { contentType, filename, ext: path.extname(filename) });

    // Register mocks for the network boundary BEFORE importing download.js.
    const realR2 = await import('../../src/utils/r2-storage.js');
    mock.module('../../src/utils/r2-storage.js', () => ({
      ...realR2,
      isR2Configured: () => true,
      uploadMediaToR2: async (type, file, ext) => {
        uploads.push({ type, size: file.size });
        return `https://cdn.test/${realR2.newMediaKey(type, ext)}`;
      },
    }));
    const { isSocialMediaUrl } = await import('../../src/utils/cobalt.js');
    mock.module('../../src/utils/cobalt.js', () => ({
      isSocialMediaUrl,
      getCobaltMediaUrls: async (_apiUrl, url) => {
        if (url.includes('photo-links')) {
          return {
            urls: [
              { url: 'https://example.com/photo.jpg', type: 'photo', filename: 'holiday.jpg' },
            ],
            direct: true,
          };
        }
        if (url.includes('toolong')) {
          return {
            urls: [
              {
                url: 'https://video.twimg.com/ext_tw_video/toolong/vid/avc1/full.mp4',
                type: 'video',
                filename: null,
              },
            ],
            direct: true,
          };
        }
        if (url.includes('huge')) {
          return {
            urls: [
              {
                url: 'https://video.twimg.com/ext_tw_video/huge/vid/avc1/big.mp4',
                type: 'video',
                filename: null,
              },
            ],
            direct: true,
          };
        }
        const { NetworkError } = await import('../../src/utils/errors.js');
        throw new NetworkError('this post is unavailable or has been deleted');
      },
      // Size probe used by the hybrid delivery mode: 'huge' URLs report a size
      // over the Discord attachment limit, everything else is tiny.
      getRemoteContentLength: async mediaUrl =>
        mediaUrl.includes('huge') ? 50 * 1024 * 1024 : 4096,
      downloadFromSocialMedia: async (_apiUrl, url) => {
        if (url.includes('photo-fallback')) {
          const { NetworkError, withCause } = await import('../../src/utils/errors.js');
          throw withCause(
            new NetworkError('could not download this TikTok post.'),
            'cobalt: error.api.fetch.fail'
          );
        }
        if (url.includes('cancelled')) {
          const { jobSignal } = await import('../../src/utils/media-file.js');
          const signal = jobSignal();
          await new Promise((_, reject) => {
            const cancel = () => reject(new Error('transport cancelled'));
            if (signal.aborted) cancel();
            else signal.addEventListener('abort', cancel, { once: true });
          });
        }
        if (url.includes('archive')) {
          return {
            ...(await media(fakeBuffer(1, 4096), 'application/zip', 'post.zip')),
            archive: true,
          };
        }
        // A carousel bigger than Discord's 10-attachment ceiling, to exercise batching.
        if (url.includes('carousel')) {
          return Promise.all(
            Array.from({ length: 12 }, (_, i) =>
              media(fakeBuffer(i + 1, 2048 + i), 'image/png', `photo_${i + 1}.png`)
            )
          );
        }
        if (url.includes('multi')) {
          return Promise.all([
            media(fakeBuffer(1, 2048), 'image/png', 'photo_1.png'),
            media(fakeBuffer(2, 3072), 'image/png', 'photo_2.png'),
          ]);
        }
        if (url.includes('trimvid')) return media(fixtures.mp4, 'video/mp4', 'clip.mp4');
        if (url.includes('trimgif')) return media(fixtures.gif, 'image/gif', 'anim.gif');
        if (url.includes('gifnamed')) return media(fixtures.mp4, 'video/mp4', 'loop.gif');
        if (url.includes('onephoto')) return media(fakeBuffer(9, 2048), 'image/png', 'one.png');
        if (url.includes('deleted')) {
          const { NetworkError } = await import('../../src/utils/errors.js');
          throw new NetworkError('this post is unavailable or has been deleted');
        }
        if (url.includes('cdnmissing') || url.includes('justposted')) {
          const { NetworkError } = await import('../../src/utils/errors.js');
          throw new NetworkError('this post is unavailable', 'CONTENT_GONE', 404);
        }
        if (url.includes('cobaltbig')) {
          const { ValidationError } = await import('../../src/utils/errors.js');
          throw new ValidationError('file is too large (max 100mb)');
        }
        if (url.includes('bothfail') || url.includes('sessionrefused')) {
          const { NetworkError, withCause } = await import('../../src/utils/errors.js');
          throw withCause(
            new NetworkError('failed to reach the download service.'),
            'cobalt: error.api.fetch.empty'
          );
        }
        if (url.includes('toolong')) {
          const { ValidationError } = await import('../../src/utils/errors.js');
          throw new ValidationError('file is too large (max 100mb)');
        }
        if (url.includes('huge')) {
          // The hybrid delivery mode must serve the direct URL for oversized
          // videos WITHOUT downloading - reaching this mock is a test failure.
          throw new Error(
            'downloadFromSocialMedia must not be called for huge videos in hybrid mode'
          );
        }
        return media(fakeBuffer(3, 4096), 'video/mp4', 'clip.mp4');
      },
    }));

    mock.module('../../src/utils/ytdlp.js', () => ({
      getYtdlpSite: () => null,
      getCookieArgs: () => [],
      ONE_ITEM: [],
      ytdlpEntries: async () => ({
        title: 'Mix',
        total: 37,
        entries: ['aaaaaaaaaaa', 'bbbbbbbbbbb'].map(id => ({
          url: `https://www.youtube.com/watch?v=${id}`,
        })),
      }),
      downloadWithYtdlp: async url => {
        const u = url || '';
        if (u.includes('photo-fallback')) {
          const { ValidationError, withCause } = await import('../../src/utils/errors.js');
          throw withCause(
            new ValidationError(
              'this link is not a downloadable video page.',
              'YTDLP_UNSUPPORTED_URL'
            ),
            'yt-dlp: ERROR: Unsupported URL: https://www.tiktok.com/@example/photo/1234567890'
          );
        }
        if (u.includes('bothfail')) {
          const { NetworkError, withCause } = await import('../../src/utils/errors.js');
          throw withCause(
            new NetworkError('the download failed. the content may be unavailable.'),
            'yt-dlp: ERROR: [twitter] Unable to extract'
          );
        }
        if (u.includes('deleted')) {
          const { NetworkError } = await import('../../src/utils/errors.js');
          throw new NetworkError('this post is unavailable or has been deleted');
        }
        if (u.includes('sessionrefused')) {
          const { ValidationError } = await import('../../src/utils/errors.js');
          throw new ValidationError('this post has no video in it.', 'NO_VIDEO');
        }
        if (u.includes('justposted')) {
          const { contentGone } = await import('../../src/utils/errors.js');
          throw contentGone(
            'yt-dlp: ERROR: [TikTok] 1: Your IP address is blocked from accessing this post'
          );
        }
        if (u.includes('toolong')) {
          const { tooLarge } = await import('../../src/utils/size-limit.js');
          throw tooLarge(1024 * 2 ** 20);
        }
        return media(fakeBuffer(4, 4096), 'video/mp4', 'clip.mp4');
      },
      YtdlpRateLimitError: class YtdlpRateLimitError extends Error {},
    }));

    const realInstagram = await import('../../src/utils/instagram.js');
    mock.module('../../src/utils/instagram.js', () => ({
      ...realInstagram,
      hasInstagramSession: () => true,
      downloadFromInstagram: async () => {
        const { NetworkError } = await import('../../src/utils/errors.js');
        throw new NetworkError('this post is unavailable', 'CONTENT_GONE', 500);
      },
    }));

    const realGallery = await import('../../src/utils/gallery-dl.js');
    mock.module('../../src/utils/gallery-dl.js', () => ({
      ...realGallery,
      downloadWithGalleryDl: async (url, options) => {
        galleryCalls.push({ url, options });
        if (url.includes('photo-fallback-denied')) {
          const { NetworkError, withCause } = await import('../../src/utils/errors.js');
          throw withCause(
            new NetworkError(
              'this post is unavailable, it may be deleted or private',
              'CONTENT_GONE'
            ),
            'gallery-dl: Requested post not available'
          );
        }
        return [
          await media(fakeBuffer(1, 2048), 'image/jpeg', 'first.jpg'),
          await media(fakeBuffer(2, 3072), 'image/jpeg', 'second.jpg'),
        ];
      },
    }));

    mock.module('../../src/utils/x-media.js', () => ({
      downloadFromX: async () => {
        const { NetworkError, withCause } = await import('../../src/utils/errors.js');
        throw withCause(
          new NetworkError('x only shows this post to signed-in accounts', 'SESSION_REFUSED'),
          'HTTP 401'
        );
      },
    }));

    const realJumpshare = await import('../../src/utils/jumpshare.js');
    mock.module('../../src/utils/jumpshare.js', () => ({
      ...realJumpshare,
      resolveJumpshareUrl: async () => 'https://cdn.jumpshare.com/download/original?token=1',
    }));

    const realFileDownloader = await import('../../src/utils/file-downloader.js');
    mock.module('../../src/utils/file-downloader.js', () => ({
      ...realFileDownloader,
      downloadFileFromUrl: async () => media(fakeBuffer(7, 4096), 'video/mp4', 'clip.mp4'),
      parseTenorUrl: async u => u,
      TENOR_VIEW_URL: /^https?:\/\/(www\.)?tenor\.com\/view\/.+-gif-(\d+)/i,
      downloadDirectMedia: async url =>
        url.endsWith('.ogg')
          ? media(Buffer.from('OggS' + 'x'.repeat(4092)), 'application/ogg', 'track.ogg')
          : media(fakeBuffer(8, 4096), 'video/mp4', 'direct.mp4'),
    }));

    // Dynamically import AFTER mocks are in place so the mocked modules are used.
    ({ handleDownloadCommand, handleDownloadContextMenuCommand } =
      await import('../../src/commands/download.js'));
    ({ runMediaJob } = await import('../../src/jobs/run-job.js'));
    ({ acquireMedia } = await import('../../src/core/acquire-media.js'));
  });

  afterAll(() => {
    mock.restore();
  });

  function downloadInteraction(url, userId = 'e2e-user', { start = null, end = null } = {}) {
    const { interaction, calls } = createFakeInteraction({ deferred: false, userId });
    const strings = { link: url, start, end };
    interaction.options = {
      getString: name => strings[name] ?? null,
      getBoolean: () => null,
      getNumber: () => null,
    };
    return { interaction, calls };
  }

  describe('handleDownloadCommand (full-pipeline E2E)', () => {
    test('TikTok photo links use the gallery fallback when cobalt and yt-dlp cannot read them', async () => {
      const url = 'https://www.tiktok.com/@example/photo/1234567890?photo-fallback';
      const { interaction, calls } = downloadInteraction(url);
      const before = galleryCalls.length;
      await handleDownloadCommand(interaction);
      assert.equal(galleryCalls.length - before, 1);
      assert.equal(galleryCalls.at(-1).url, url);
      const names = calls.editReply[0].files.map(file => file.name);
      assert.match(names[0], /^[0-9a-f]{32}\.jpg$/);
      assert.match(names[1], /^[0-9a-f]{32}\.jpg$/);
      assert.notEqual(names[0], names[1]);
      assert.equal(calls.editReply[0].files[0].attachment[0], 1);
      assert.equal(calls.editReply[0].files[1].attachment[0], 2);
    });

    test('TikTok short links can reach the photo fallback', async () => {
      const url = 'https://vm.tiktok.com/photo-fallback/';
      const { interaction, calls } = downloadInteraction(url);
      const target = 'https://www.tiktok.com/@example/photo/1234567890?photo-fallback';
      const spy = spyOn(axios, 'get').mockResolvedValue({
        data: { destroy() {} },
        request: { res: { responseUrl: target } },
      });
      try {
        const before = galleryCalls.length;
        await handleDownloadCommand(interaction);
        assert.equal(galleryCalls.length - before, 1);
        assert.equal(galleryCalls.at(-1).url, target);
        assert.equal(calls.editReply[0].files.length, 2);
        assert.ok(spy.mock.calls[0][1].beforeRedirect);
      } finally {
        spy.mockRestore();
      }
    });

    test('a working TikTok carousel keeps using cobalt', async () => {
      const { interaction, calls } = downloadInteraction(
        'https://www.tiktok.com/@example/photo/1234567890?multi'
      );
      const before = galleryCalls.length;
      await handleDownloadCommand(interaction);
      assert.equal(galleryCalls.length, before);
      assert.equal(calls.editReply[0].files.length, 2);
    });

    test('other unsupported URLs do not invoke the TikTok gallery fallback', async () => {
      const { interaction } = downloadInteraction('https://x.com/example/status/photo-fallback');
      const before = galleryCalls.length;
      await handleDownloadCommand(interaction);
      assert.equal(galleryCalls.length, before);
    });

    test('a post the site calls gone a minute after it went up is reported as too new', async () => {
      const id = BigInt(Math.floor(Date.now() / 1000) - 60) << 32n;
      const { interaction, calls } = downloadInteraction(
        `https://www.tiktok.com/@example/video/${id}?justposted`
      );
      await handleDownloadCommand(interaction);
      assert.equal(
        calls.editReply[0].content,
        'this post was only just published and is not downloadable yet, try again in a minute.'
      );
    });

    test('a failed TikTok gallery fallback records all extractors and its real cause', async () => {
      const url = 'https://www.tiktok.com/@example/photo/1234567890?photo-fallback-denied';
      const { interaction, calls } = downloadInteraction(url);
      const since = Date.now();
      await handleDownloadCommand(interaction);
      assert.equal(
        calls.editReply[0].content,
        'this post is unavailable, it may be deleted or private'
      );
      const { getAlerts } = await import('../../src/utils/database.js');
      const alert = (await getAlerts({ command: 'download', startTime: since, limit: 50 }))
        .map(row => JSON.parse(row.metadata))
        .find(metadata => metadata.url === url);
      assert.ok(alert);
      assert.equal(alert.cause, 'gallery-dl: Requested post not available');
      assert.deepEqual(
        alert.trail.map(step => step.step),
        ['cobalt', 'yt-dlp', 'gallery-dl']
      );
    });

    test('Jumpshare file pages reach the extractor and attach the media', async () => {
      const { interaction, calls } = downloadInteraction(
        'https://jumpshare.com/s/file123AbC',
        'e2e-jumpshare'
      );
      await handleDownloadCommand(interaction);
      assert.strictEqual(calls.editReply.length, 1);
      assert.strictEqual(calls.editReply[0].files?.length, 1);
      assert.ok(calls.editReply[0].files[0].name.endsWith('.mp4'));
    });

    test('Google Drive file links download through their own extractor', async () => {
      const { withJobDir } = await import('../../src/utils/media-file.js');
      await withJobDir(async () => {
        const result = await acquireMedia(
          'https://drive.google.com/file/d/1LuUURO_7J7stf0u59TH7NykJLvnA-uoO/view?usp=sharing',
          { urlOnly: true }
        );
        assert.strictEqual(result.kind, 'file');
        assert.strictEqual(result.downloadMethod, 'google-drive');
      });
    });

    test('tt.site short links pass the command source check and attach TikTok media', async () => {
      const { interaction, calls } = downloadInteraction(
        'https://www.tt.site/t/short123/',
        'e2e-tt-site'
      );
      await handleDownloadCommand(interaction);
      assert.strictEqual(calls.editReply.length, 1);
      assert.strictEqual(calls.editReply[0].files?.length, 1);
    });

    test('the shared downloader canonicalizes tt.site before web stream routing', async () => {
      const result = await acquireMedia('https://www.tt.site/t/short123/', {
        urlOnly: false,
        streamFirst: async (url, method) => {
          assert.strictEqual(url, 'https://tiktok.com/t/short123/');
          assert.strictEqual(method, 'cobalt');
          return { files: [] };
        },
      });
      assert.strictEqual(result.kind, 'stream');
    });

    test('Jumpshare uses its own extractor instead of passing page HTML to the web stream lane', async () => {
      const { withJobDir } = await import('../../src/utils/media-file.js');
      await withJobDir(async () => {
        const result = await acquireMedia('https://jumpshare.com/s/file123AbC', {
          urlOnly: true,
          streamFirst: async (_url, method) => {
            assert.strictEqual(method, 'jumpshare');
            return null;
          },
        });
        assert.strictEqual(result.kind, 'file');
        assert.strictEqual(result.downloadMethod, 'jumpshare');
      });
    });

    test('an Instagram post the session says is gone stops before yt-dlp', async () => {
      await assert.rejects(
        acquireMedia('https://www.instagram.com/p/bothfail/', { urlOnly: false }),
        error =>
          error.code === 'CONTENT_GONE' && error.trail.some(s => s.step === 'instagram session')
      );
    });

    test("an X session refusal is the reason, not a logged-out engine's empty answer", async () => {
      const error = await acquireMedia('https://x.com/sessionrefused/status/1234567890123456789', {
        urlOnly: false,
      }).catch(caught => caught);
      assert.deepStrictEqual(
        [error.code, ...error.trail.map(s => s.step)],
        ['SESSION_REFUSED', 'cobalt twitter delivery', 'cobalt', 'x', 'yt-dlp', 'cobalt direct url']
      );
    });

    test('cobalt calling a TikTok video gone still lets yt-dlp try', async () => {
      const result = await acquireMedia('https://www.tiktok.com/@a/video/cdnmissing', {
        urlOnly: false,
      });
      assert.strictEqual(result.downloadMethod, 'ytdlp');
    });

    test('a file too large for cobalt still lets yt-dlp pick a smaller one', async () => {
      const result = await acquireMedia('https://x.com/a/status/cobaltbig', { urlOnly: false });
      assert.strictEqual(result.downloadMethod, 'ytdlp');
    });

    test('direct Ogg audio is downloaded and attached', async () => {
      const { interaction, calls } = downloadInteraction('https://example.com/track.ogg');
      await handleDownloadCommand(interaction);
      const [file] = calls.editReply[0].files;
      assert.ok(file.name.endsWith('.ogg'));
      assert.strictEqual(file.attachment.subarray(0, 4).toString(), 'OggS');
    });

    test('direct audio over the attachment limit uses the audio R2 lane', async () => {
      const { interaction, calls } = downloadInteraction('https://example.com/track.ogg');
      interaction.attachmentSizeLimit = 1000;
      await handleDownloadCommand(interaction);
      assert.match(calls.editReply[0].content, /https:\/\/cdn\.test\/audio\/[0-9a-f]{32}\.ogg/);
      assert.deepStrictEqual(uploads.at(-1), { type: 'audio', size: 4096 });
    });

    test('a rejected gallery upload falls back to links for every file', async () => {
      const { interaction, calls } = downloadInteraction(
        `https://x.com/user/status/carousel-reject-${Date.now()}`
      );
      const edit = interaction.editReply;
      interaction.editReply = async payload => {
        if (payload.files?.length)
          throw Object.assign(new Error('upload rejected'), { status: 413 });
        return edit(payload);
      };
      const before = uploads.length;
      await handleDownloadCommand(interaction);
      assert.strictEqual(uploads.length - before, 10);
      assert.strictEqual(calls.editReply[0].content.match(/https:\/\/cdn\.test\//g).length, 10);
      assert.strictEqual(calls.followUp[0].files.length, 2);
    });

    test('a rejected ZIP upload falls back to an archive link', async () => {
      const { interaction, calls } = downloadInteraction(
        `https://x.com/user/status/archive-${Date.now()}`
      );
      const edit = interaction.editReply;
      interaction.editReply = async payload => {
        if (payload.files?.length)
          throw Object.assign(new Error('upload rejected'), { status: 413 });
        return edit(payload);
      };
      const before = uploads.length;
      await handleDownloadCommand(interaction);
      assert.deepStrictEqual(uploads.slice(before), [{ type: 'archive', size: 4096 }]);
      assert.match(calls.editReply[0].content, /https:\/\/cdn\.test\/archives\/[0-9a-f]{32}\.zip/);
    });

    test('a cancelled worker job stops acquisition and replies with the timeout reason', async () => {
      const since = Date.now();
      const { interaction, calls } = createFakeInteraction({ deferred: true });
      const { AppError } = await import('../../src/utils/errors.js');
      const controller = new AbortController();
      const timer = setTimeout(
        () =>
          controller.abort(
            new AppError(
              'processing took too long. please try a smaller file or shorter clip.',
              'JOB_TIMEOUT'
            )
          ),
        50
      );
      try {
        await runMediaJob(
          interaction,
          { kind: 'download', args: { url: 'https://x.com/user/status/cancelled' } },
          { signal: controller.signal }
        );
        assert.strictEqual(
          calls.editReply.at(-1).content,
          'processing took too long. please try a smaller file or shorter clip.'
        );
        const record = (await getAlerts({ command: 'download', startTime: since, limit: 50 }))
          .map(row => JSON.parse(row.metadata))
          .find(metadata => metadata.url === 'https://x.com/user/status/cancelled');
        assert.strictEqual(record.code, 'JOB_TIMEOUT');
        assert.match(record.cause, /transport cancelled/);
      } finally {
        clearTimeout(timer);
      }
    });

    test('a rejected gallery follow-up falls back without resending the first batch', async () => {
      const { interaction, calls } = downloadInteraction(
        `https://x.com/user/status/carousel-followup-${Date.now()}`
      );
      const followUp = interaction.followUp;
      interaction.followUp = async payload => {
        if (payload.files?.length)
          throw Object.assign(new Error('upload rejected'), { status: 413 });
        return followUp(payload);
      };
      const before = uploads.length;
      await handleDownloadCommand(interaction);
      assert.strictEqual(uploads.length - before, 2);
      assert.strictEqual(calls.editReply[0].files.length, 10);
      assert.strictEqual(calls.followUp[0].content.match(/https:\/\/cdn\.test\//g).length, 2);
    });

    test('an expired reply produces a specific error and does not upload to R2', async () => {
      const { interaction } = downloadInteraction(
        `https://x.com/user/status/multi-expired-${Date.now()}`
      );
      const contents = [];
      interaction.editReply = async payload => {
        contents.push(payload.content);
        throw Object.assign(new Error('invalid token'), { code: 50027 });
      };
      const before = uploads.length;
      await handleDownloadCommand(interaction);
      assert.strictEqual(uploads.length, before);
      assert.match(contents.at(-1), /discord reply expired/);
    });

    test('a deleted reply message is not a failure and does not upload to R2', async () => {
      const url = `https://x.com/user/status/multi-deleted-${Date.now()}`;
      const { interaction } = downloadInteraction(url);
      let edits = 0;
      interaction.editReply = async () => {
        edits++;
        throw Object.assign(new Error('Unknown Message'), { code: 10008 });
      };
      const before = uploads.length;
      const since = Date.now();
      await handleDownloadCommand(interaction);
      assert.strictEqual(uploads.length, before);
      assert.strictEqual(edits, 1);
      const alerts = await getAlerts({ command: 'download', startTime: since, limit: 50 });
      assert.ok(!alerts.some(row => JSON.parse(row.metadata).url === url));
    });

    test('a single file just under the limit goes as a link, leaving room for the upload framing', async () => {
      const { interaction, calls } = downloadInteraction(
        `https://x.com/user/status/over-headroom-${Date.now()}`,
        'e2e-dl-headroom'
      );
      interaction.attachmentSizeLimit = 4096 + 1024;
      await handleDownloadCommand(interaction);
      assert.strictEqual(calls.editReply[0].files, undefined);
      assert.match(calls.editReply[0].content, /https:\/\/cdn\.test\//);
    });

    test('URL-only photo galleries reply with the plain photo link', async () => {
      await setSetting('url_only_mode', true);
      try {
        const { interaction, calls } = downloadInteraction('https://x.com/user/status/photo-links');
        await handleDownloadCommand(interaction);
        const reply = calls.editReply[0];
        assert.equal(reply.content, 'https://example.com/photo.jpg');
        assert.equal(reply.embeds, undefined);
        assert.equal(reply.files, undefined);
      } finally {
        await setSetting('url_only_mode', false);
      }
    });

    test('a failed gallery follow-up tells the user only part was sent', async () => {
      const { interaction, calls } = downloadInteraction(
        'https://x.com/user/status/carousel-denied'
      );
      interaction.followUp = async () => {
        throw Object.assign(new Error('Missing Permissions'), { code: 50013 });
      };
      await handleDownloadCommand(interaction);
      assert.equal(calls.editReply[0].files.length, 10);
      const error = calls.editReply.at(-1);
      assert.match(error.content, /only part of this post was sent/);
    });

    test('single-file video: downloads, saves, and replies with a Discord attachment', async () => {
      const url = `https://x.com/user/status/single-${Date.now()}`;
      const { interaction, calls } = downloadInteraction(url, 'e2e-dl-single');

      await handleDownloadCommand(interaction);

      assert.strictEqual(calls.deferReply.length, 1, 'handler defers the reply');
      assert.strictEqual(calls.editReply.length, 1, 'exactly one reply');
      const reply = calls.editReply[0];
      assert.ok(reply.files, 'reply includes files (Discord attachment path)');
      assert.strictEqual(reply.files.length, 1);
      assert.ok(reply.files[0].name.endsWith('.mp4'), 'attachment has .mp4 filename');
      assert.strictEqual(reply.content, '');
      assert.equal(reply.embeds, undefined);
    });

    test('a youtube playlist replies once with each video and says the list was cut', async () => {
      const url = 'https://www.youtube.com/playlist?list=PLe2e';
      const { interaction, calls } = downloadInteraction(url, 'e2e-dl-playlist');

      await handleDownloadCommand(interaction);

      assert.strictEqual(calls.editReply.length, 1, 'exactly one reply');
      const reply = calls.editReply[0];
      assert.strictEqual(reply.files?.length, 2, 'one attachment per video');
      assert.ok(reply.content.includes('the first 2 of 37 videos.'), reply.content);
    });

    test('multi-file picker: downloads array and replies with multiple attachments', async () => {
      const url = `https://x.com/user/status/multi-${Date.now()}`;
      const { interaction, calls } = downloadInteraction(url, 'e2e-dl-multi');

      await handleDownloadCommand(interaction);

      assert.strictEqual(calls.editReply.length, 1, 'exactly one reply');
      const reply = calls.editReply[0];
      assert.ok(reply.files, 'reply includes files');
      assert.strictEqual(reply.files.length, 2, 'two attachments for two photos');
      const names = reply.files.map(f => f.name);
      assert.ok(
        names.every(n => n.endsWith('.png')),
        'both attachments are .png'
      );
    });

    // Regression: Discord rejects a message carrying more than 10 attachments (50035), so a
    // 12-file carousel sent as one message failed entirely, the user got nothing, and the
    // operation was still recorded as a success.
    test('carousel over the attachment cap: splits across a reply plus follow-ups', async () => {
      const url = `https://x.com/user/status/carousel-${Date.now()}`;
      const { interaction, calls } = downloadInteraction(url, 'e2e-dl-carousel');

      await handleDownloadCommand(interaction);

      assert.strictEqual(calls.editReply.length, 1, 'still exactly one reply edit');
      assert.strictEqual(calls.followUp.length, 1, 'the overflow goes out as a follow-up');

      const batches = [calls.editReply[0].files, ...calls.followUp.map(call => call.files)];
      assert.deepStrictEqual(
        batches.map(batch => batch.length),
        [10, 2],
        'no message may carry more than 10 attachments'
      );

      // Every file must still arrive, in order, the delivery split must not drop or reorder.
      const delivered = batches.flatMap(batch => batch.map(file => file.name));
      assert.strictEqual(delivered.length, 12, 'all 12 files delivered');
      assert.strictEqual(new Set(delivered).size, 12, 'no duplicated attachment');
      assert.ok(
        delivered.every(name => name.endsWith('.png')),
        'every delivered attachment is a .png'
      );
    });

    test('deleted post: curated error message reaches the user, no files', async () => {
      const url = `https://x.com/user/status/deleted-${Date.now()}`;
      const { interaction, calls } = downloadInteraction(url, 'e2e-dl-deleted');

      await handleDownloadCommand(interaction);

      assert.strictEqual(calls.editReply.length, 1);
      assert.strictEqual(
        calls.editReply[0].content,
        'this post is unavailable or has been deleted'
      );
      assert.strictEqual(calls.editReply[0].files, undefined, 'no files on error');
    });

    test('a failed fallback chain records the link, the cause and every step tried', async () => {
      const url = `https://x.com/user/status/bothfail-${Date.now()}`;
      const since = Date.now();
      const { interaction, calls } = downloadInteraction(url, 'e2e-dl-bothfail');

      await handleDownloadCommand(interaction);

      assert.strictEqual(
        calls.editReply.at(-1).content,
        'the download failed. the content may be unavailable.'
      );
      const { getAlerts } = await import('../../src/utils/database.js');
      const alert = (await getAlerts({ command: 'download', startTime: since, limit: 50 }))
        .map(row => JSON.parse(row.metadata))
        .find(metadata => metadata.url === url);
      assert.ok(alert, 'a failure record for this link');
      assert.strictEqual(alert.cause, 'yt-dlp: ERROR: [twitter] Unable to extract');
      assert.deepStrictEqual(
        alert.trail.map(step => step.step),
        ['cobalt twitter delivery', 'cobalt', 'yt-dlp', 'cobalt direct url']
      );
      assert.strictEqual(alert.trail[1].error, 'cobalt: error.api.fetch.empty');
      assert.strictEqual(alert.trail[2].error, 'yt-dlp: ERROR: [twitter] Unable to extract');
    });

    test('an unsupported site points to the list of supported sites, the record is unchanged', async () => {
      const url = `https://gelbooru.com/index.php?id=${Date.now()}`;
      const since = Date.now();
      const { interaction, calls } = downloadInteraction(url);
      await handleDownloadCommand(interaction);
      assert.strictEqual(
        calls.reply[0].content,
        'url is not from a supported social media platform. supported sites are listed on <https://gronka.dev/#sites>.'
      );
      const alert = (await getAlerts({ command: 'download', startTime: since, limit: 50 }))
        .map(row => JSON.parse(row.metadata))
        .find(metadata => metadata.url === url);
      assert.strictEqual(alert.errorClass, 'invalid_social_media_url');
      assert.strictEqual(alert.error, 'url is not from a supported social media platform.');
    });

    test('a discord message link is not fetched: the reply says to right-click it', async () => {
      const url = `https://discord.com/channels/1/2/${Date.now()}`;
      const since = Date.now();
      const { interaction, calls } = downloadInteraction(url);
      await handleDownloadCommand(interaction);
      assert.strictEqual(
        calls.reply[0].content,
        "that's a link to a discord message. right-click it and pick apps, then download or convert."
      );
      assert.strictEqual(calls.deferReply.length, 0);
      const alert = (await getAlerts({ command: 'download', startTime: since, limit: 50 }))
        .map(row => JSON.parse(row.metadata))
        .find(metadata => metadata.url === url);
      assert.strictEqual(alert.errorClass, 'discord_message_link');
    });

    test('right-click download finds the link in a forwarded message', async () => {
      const { interaction, calls } = createFakeInteraction({ deferred: false });
      interaction.commandName = 'download';
      interaction.isMessageContextMenuCommand = () => true;
      interaction.targetMessage = {
        content: '',
        attachments: [],
        messageSnapshots: new Map([
          ['s', { content: 'https://x.com/user/status/forwarded-1', attachments: [] }],
        ]),
      };
      await handleDownloadContextMenuCommand(interaction, new Map());
      assert.strictEqual(calls.editReply[0].files.length, 1);
    });

    test('turned-off source: /download is refused with a curated message, no files', async () => {
      // Turn off the Twitter/X source, then attempt an x.com download.
      await setSetting('disabled_services', JSON.stringify(['twitter']));
      try {
        const url = `https://x.com/user/status/disabled-${Date.now()}`;
        const { interaction, calls } = downloadInteraction(url, 'e2e-dl-disabled');

        await handleDownloadCommand(interaction);

        assert.strictEqual(calls.editReply.length, 1, 'exactly one reply');
        assert.strictEqual(
          calls.editReply[0].content,
          'downloads from Twitter / X are turned off.'
        );
        assert.strictEqual(calls.editReply[0].files, undefined, 'no files when the source is off');
      } finally {
        await setSetting('disabled_services', '[]');
      }
    });

    test('hybrid delivery: oversized X/Twitter video is served as a direct URL with no download', async () => {
      // getRemoteContentLength reports 50MB (over the Discord limit), so the hybrid
      // twitter_delivery policy must reply with the direct URL; the download mock
      // throws if reached, proving no bytes were transferred.
      const url = `https://x.com/user/status/huge-${Date.now()}`;
      const { interaction, calls } = downloadInteraction(url, 'e2e-dl-huge');
      interaction.attachmentSizeLimit = 20 * 1024 * 1024;

      await handleDownloadCommand(interaction);

      assert.strictEqual(calls.editReply.length, 1, 'exactly one reply');
      assert.strictEqual(
        calls.editReply[0].content,
        'https://video.twimg.com/ext_tw_video/huge/vid/avc1/big.mp4',
        'reply is the direct media URL'
      );
      assert.strictEqual(calls.editReply[0].files, undefined, 'no attachment');
    });

    test('too-large X/Twitter video: falls back to the direct media URL, no files', async () => {
      // Cobalt download fails (too large), yt-dlp fallback fails (too large too), so the
      // command should hand out the direct video.twimg.com URL from cobalt instead of erroring.
      const url = `https://x.com/user/status/toolong-${Date.now()}`;
      const { interaction, calls } = downloadInteraction(url, 'e2e-dl-toolong');

      await handleDownloadCommand(interaction);

      assert.strictEqual(calls.editReply.length, 1, 'exactly one reply');
      assert.strictEqual(
        calls.editReply[0].content,
        'https://video.twimg.com/ext_tw_video/toolong/vid/avc1/full.mp4',
        'reply is the direct media URL'
      );
      assert.strictEqual(calls.editReply[0].files, undefined, 'no attachment');
    });

    test('trimmed video: ffmpeg cuts the requested range and sends an mp4', async () => {
      const url = `https://x.com/user/status/trimvid-${Date.now()}`;
      const { interaction, calls } = downloadInteraction(url, 'e2e-dl-trimvid', {
        start: '1',
        end: '3',
      });

      await handleDownloadCommand(interaction);

      const [file] = calls.editReply[0].files;
      assert.ok(file.name.endsWith('.mp4'));
      const seconds = probeSeconds(file.attachment, '.mp4');
      assert.ok(seconds > 1.5 && seconds < 2.6, `trimmed to ~2s, got ${seconds}`);
    });

    test('trimmed gif: cut and sent back as a gif', async () => {
      const url = `https://x.com/user/status/trimgif-${Date.now()}`;
      const { interaction, calls } = downloadInteraction(url, 'e2e-dl-trimgif', {
        start: '1',
        end: '3',
      });

      await handleDownloadCommand(interaction);

      const [file] = calls.editReply[0].files;
      assert.ok(file.name.endsWith('.gif'));
      const seconds = probeSeconds(file.attachment, '.gif');
      assert.ok(seconds > 1.5 && seconds < 2.6, `trimmed to ~2s, got ${seconds}`);
    });

    test('mp4 served under a .gif name: trimmed into a real gif', async () => {
      const url = `https://x.com/user/status/gifnamed-${Date.now()}`;
      const { interaction, calls } = downloadInteraction(url, 'e2e-dl-gifnamed', {
        start: '1',
        end: '3',
      });

      await handleDownloadCommand(interaction);

      const [file] = calls.editReply[0].files;
      assert.ok(file.name.endsWith('.gif'));
      assert.strictEqual(file.attachment.subarray(0, 3).toString(), 'GIF');
    });

    test('trim ffmpeg cannot do: the untrimmed file is still delivered', async () => {
      const url = `https://x.com/user/status/badtrim-${Date.now()}`;
      const { interaction, calls } = downloadInteraction(url, 'e2e-dl-badtrim', { start: '1' });

      await handleDownloadCommand(interaction);

      const [file] = calls.editReply[0].files;
      assert.ok(file.name.endsWith('.mp4'));
      assert.strictEqual(file.attachment.length, 4096, 'original bytes');
    });

    test('single image: sent as an attachment with its own extension', async () => {
      const url = `https://x.com/user/status/onephoto-${Date.now()}`;
      const { interaction, calls } = downloadInteraction(url, 'e2e-dl-onephoto');

      await handleDownloadCommand(interaction);

      assert.ok(calls.editReply[0].files[0].name.endsWith('.png'));
    });

    test('file over the attachment limit: uploaded to R2 under a random name and linked', async () => {
      const url = `https://x.com/user/status/over-${Date.now()}`;
      const { interaction, calls } = downloadInteraction(url, 'e2e-dl-over');
      interaction.attachmentSizeLimit = 1000;

      await handleDownloadCommand(interaction);

      assert.strictEqual(calls.editReply.length, 1);
      assert.strictEqual(calls.editReply[0].files, undefined, 'no attachment');
      assert.match(calls.editReply[0].content, /https:\/\/cdn\.test\/videos\/[0-9a-f]{32}\.mp4/);
      assert.deepStrictEqual(uploads.at(-1), { type: 'video', size: 4096 });
    });

    test('gallery with one oversized item: small one attaches, big one becomes a link', async () => {
      const url = `https://x.com/user/status/multi-split-${Date.now()}`;
      const { interaction, calls } = downloadInteraction(url, 'e2e-dl-multisplit');
      interaction.attachmentSizeLimit = 2048 + 64 * 1024 + 100;

      await handleDownloadCommand(interaction);

      const reply = calls.editReply[0];
      assert.strictEqual(reply.files.length, 1, 'only the 2048-byte photo attaches');
      assert.match(reply.content, /https:\/\/cdn\.test\/images\/[0-9a-f]{32}\.png/);
    });
  });
}
