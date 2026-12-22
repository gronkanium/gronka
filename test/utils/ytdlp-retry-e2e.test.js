import { test, describe, beforeAll, afterAll } from 'bun:test';
import assert from 'node:assert';
import { EventEmitter } from 'events';
import fsSync from 'fs';
import path from 'path';
import { mock } from 'bun:test';
import axios from 'axios';
import * as realChildProcess from 'child_process';
import * as realTimers from 'node:timers/promises';
import { promisify } from 'util';

// Exercises the retry-on-generic-failure behavior in ytdlp.js's executeYtdlpWithRetry.
// spawn() is mocked at the module level so this runs without a real yt-dlp binary or network
// access.
//
// `bun test` runs every file in ONE process and mock.module() is process-global, so this file
// must not register its child_process mock during the plain test:safe run - it would leak into
// every other file that spawns. GRONKA_E2E is set only by the test:e2e script.
const mocksSupported = process.env.GRONKA_E2E === 'true';

function fakeChildProcess() {
  const child = new EventEmitter();
  child.stdout = new EventEmitter();
  child.stderr = new EventEmitter();
  child.kill = () => {};
  return child;
}

if (!mocksSupported) {
  describe('yt-dlp generic-failure retry', () => {
    test.skip('module mocks are e2e-only (run via bun run test:e2e)', () => {});
  });
} else {
  let downloadWithYtdlp;
  let acquireMedia;

  // Reconfigured per-test: an array of (child, outputDir) => void functions, one per
  // successive spawn() call.
  let spawnBehaviors;
  let spawnCallLog;
  // Successive yt-dlp size-probe answers (stdout), one per execFile('yt-dlp') call.
  let probeAnswers = [];
  // Past pid_max, so a group kill aimed at a fake can never reach a real process.
  const fakes = new Map();
  let nextPid = 1e9;
  const realKill = process.kill;

  beforeAll(async () => {
    process.kill = (pid, signal) =>
      fakes.has(-pid) ? fakes.get(-pid).kill(signal) : realKill.call(process, pid, signal);
    const execFile = (...args) => realChildProcess.execFile(...args);
    execFile[promisify.custom] = (cmd, args, options) =>
      cmd === 'yt-dlp'
        ? Promise.resolve({ stdout: probeAnswers.shift() ?? '' })
        : promisify(realChildProcess.execFile)(cmd, args, options);
    const childProcessMock = () => ({
      // Other modules in the dependency chain (e.g. video-processor/utils.js) also import
      // from 'child_process' - pass everything else through untouched and only override spawn.
      ...realChildProcess,
      execFile,
      spawn: (cmd, args) => {
        const child = fakeChildProcess();
        child.pid = ++nextPid;
        fakes.set(child.pid, child);
        const callNumber = spawnCallLog.push({ args });
        // executeYtdlp passes '-o', '<outputDir>/%(title)s.%(ext)s' - recover the real
        // per-call temp directory so a "successful" run can drop a file there.
        const outputTemplate = args[args.indexOf('-o') + 1];
        const outputDir = path.dirname(outputTemplate);
        setTimeout(() => {
          const behavior = spawnBehaviors[callNumber - 1];
          behavior(child, outputDir);
        });
        return child;
      },
    });
    // Bun resolves bare 'child_process' and 'node:child_process' to distinct module records,
    // so both specifiers need the mock for it to catch every importer.
    mock.module('child_process', childProcessMock);
    mock.module('node:child_process', childProcessMock);
    // Medal's publish wait would otherwise sleep 14 s per test.
    const { setTimeout: realSleep } = realTimers;
    mock.module('node:timers/promises', () => ({
      ...realTimers,
      setTimeout: (_ms, value, options) => realSleep(0, value, options),
    }));

    ({ downloadWithYtdlp } = await import('../../src/utils/ytdlp.js'));
    ({ acquireMedia } = await import('../../src/core/acquire-media.js'));
  });

  afterAll(() => {
    mock.restore();
    process.kill = realKill;
  });

  function genericFailure(child) {
    child.stderr.emit('data', Buffer.from('completely unrecognized yt-dlp failure output'));
    child.emit('close', 1);
  }

  function rateLimitFailure(child) {
    child.stderr.emit('data', Buffer.from('ERROR: HTTP Error 429: Too Many Requests'));
    child.emit('close', 1);
  }

  function success(child, outputDir) {
    const outputFilePath = path.join(outputDir, 'video.mp4');
    // Must be >= 1KB - executeYtdlp treats smaller files as a failed download.
    fsSync.writeFileSync(outputFilePath, Buffer.alloc(2048, 1));
    child.stdout.emit('data', Buffer.from(outputFilePath + '\n'));
    child.emit('close', 0);
  }

  describe('yt-dlp disk watchdog', () => {
    test('stops a download that writes past twice the size limit', async () => {
      let killed = false;
      const runaway = (child, outputDir) => {
        child.kill = () => {
          killed = true;
          child.emit('close', null);
        };
        fsSync.writeFileSync(path.join(outputDir, 'video.mp4.part'), Buffer.alloc(5000, 1));
      };
      spawnCallLog = [];
      spawnBehaviors = [runaway];
      const error = await downloadWithYtdlp('https://youtu.be/endless', {
        maxSize: 1000,
      }).catch(caught => caught);
      assert.ok(killed, 'yt-dlp should have been killed');
      assert.strictEqual(error.name, 'ValidationError');
      assert.match(error.cause.message, /on disk/);
    });

    test('stops a clip download that stops writing, then fetches the whole video', async () => {
      const realNow = Date.now;
      let offset = 0;
      Date.now = () => realNow() + offset;
      let killed = false;
      const stuck = (child, outputDir) => {
        child.kill = () => {
          killed = true;
          child.emit('close', null);
        };
        fsSync.writeFileSync(path.join(outputDir, 'clip.mp4.part'), Buffer.alloc(100, 1));
        setTimeout(() => (offset = 4 * 60 * 1000), 2500);
      };
      spawnCallLog = [];
      spawnBehaviors = [stuck, rateLimitFailure];
      try {
        await downloadWithYtdlp('https://youtu.be/stuck', {
          maxSize: Infinity,
          startTime: 85,
          duration: 7,
        }).catch(() => {});
      } finally {
        Date.now = realNow;
      }
      assert.ok(killed, 'the stalled clip download should have been killed');
      assert.strictEqual(spawnCallLog.length, 2);
      assert.ok(spawnCallLog[0].args.includes('--download-sections'));
      assert.ok(!spawnCallLog[1].args.includes('--download-sections'));
    });
  });

  describe('yt-dlp size fit', () => {
    const MB = 1048576;
    const runaway = (child, outputDir) => {
      child.kill = () => child.emit('close', null);
      fsSync.writeFileSync(path.join(outputDir, 'video.mp4.part'), Buffer.alloc(3 * MB, 1));
    };

    test('an over-limit video is fetched again in a format that fits, and says so', async () => {
      spawnCallLog = [];
      spawnBehaviors = [runaway, success];
      probeAnswers = ['', '398+140 600000'];
      const file = await downloadWithYtdlp('https://youtu.be/long', { maxSize: MB });
      const retry = spawnCallLog[1].args;
      assert.strictEqual(retry[retry.indexOf('-f') + 1], '398+140');
      assert.strictEqual(file.note, 'sent at 720p to fit the 1MB limit.');
    });

    test('a fit at full resolution adds no note', async () => {
      spawnCallLog = [];
      spawnBehaviors = [runaway, success];
      probeAnswers = ['399+140 600000'];
      const file = await downloadWithYtdlp('https://youtu.be/long', { maxSize: MB });
      assert.strictEqual(file.note, null);
    });

    test('no format with a known size that fits keeps the too-large error', async () => {
      spawnCallLog = [];
      spawnBehaviors = [runaway];
      probeAnswers = ['137+140 2000000', '', ''];
      const error = await downloadWithYtdlp('https://youtu.be/long', { maxSize: MB }).catch(
        caught => caught
      );
      assert.strictEqual(error.code, 'TOO_LARGE');
      assert.strictEqual(spawnCallLog.length, 1);
    });
  });

  describe('yt-dlp generic-failure retry', () => {
    test('the failure keeps yt-dlp ERROR line as its cause', async () => {
      const failing = child => {
        child.stderr.emit(
          'data',
          Buffer.from(
            '[instagram:story] x: Downloading\nERROR: [instagram:story] You need to log in\n'
          )
        );
        child.emit('close', 1);
      };
      spawnCallLog = [];
      spawnBehaviors = [failing, failing];
      const error = await downloadWithYtdlp('https://youtu.be/needs-login', {
        maxSize: Infinity,
      }).catch(caught => caught);
      assert.strictEqual(
        error.cause.message,
        'yt-dlp: ERROR: [instagram:story] You need to log in'
      );
    });

    test('retries once and succeeds when the first attempt hits the generic failure bucket', async () => {
      spawnCallLog = [];
      spawnBehaviors = [genericFailure, success];

      const result = await downloadWithYtdlp('https://youtu.be/retry-success', {
        maxSize: Infinity,
      });

      assert.strictEqual(spawnCallLog.length, 2, 'expected exactly one retry (two spawn calls)');
      assert.ok(result.size > 0);
    });

    test('does not retry a confirmed-state failure (rate limit)', async () => {
      spawnCallLog = [];
      spawnBehaviors = [rateLimitFailure];

      await assert.rejects(
        () =>
          downloadWithYtdlp('https://youtu.be/rate-limited', {
            maxSize: Infinity,
          }),
        error => error.name === 'YtdlpRateLimitError'
      );

      assert.strictEqual(spawnCallLog.length, 1, 'rate-limit failures should not be retried');
    });

    test('gives up after the retry also fails with the generic bucket', async () => {
      spawnCallLog = [];
      spawnBehaviors = [genericFailure, genericFailure];

      await assert.rejects(
        () =>
          downloadWithYtdlp('https://youtu.be/still-failing', {
            maxSize: Infinity,
          }),
        error =>
          error.code === 'YTDLP_UNKNOWN' &&
          error.message === 'could not download this YouTube link.'
      );

      assert.strictEqual(
        spawnCallLog.length,
        2,
        'expected exactly one retry attempt, then give up'
      );
    });
  });

  describe('TikTok video missing from the local CDN', () => {
    function missingCopy(child) {
      child.stderr.emit(
        'data',
        Buffer.from('ERROR: unable to download video data: HTTP Error 404: Not Found')
      );
      child.emit('close', 1);
    }
    const url = 'https://www.tiktok.com/@a/video/7667652642516028679';

    test('retries once through the geo proxy, without the session cookies', async () => {
      process.env.GEO_PROXY_URL = 'http://vpn:8888';
      const jar = path.join(process.cwd(), 'temp', 'test-cookies.txt');
      fsSync.mkdirSync(path.dirname(jar), { recursive: true });
      fsSync.writeFileSync(jar, '# Netscape HTTP Cookie File\n');
      const savedJar = process.env.YTDLP_COOKIES_PATH;
      process.env.YTDLP_COOKIES_PATH = jar;
      spawnCallLog = [];
      spawnBehaviors = [missingCopy, success];
      try {
        const result = await downloadWithYtdlp(url, { maxSize: Infinity });
        assert.ok(result.size > 0);
      } finally {
        delete process.env.GEO_PROXY_URL;
        if (savedJar === undefined) delete process.env.YTDLP_COOKIES_PATH;
        else process.env.YTDLP_COOKIES_PATH = savedJar;
        fsSync.rmSync(jar, { force: true });
      }
      assert.strictEqual(spawnCallLog.length, 2);
      assert.ok(!spawnCallLog[0].args.includes('--proxy'));
      assert.ok(spawnCallLog[0].args.includes('--cookies'));
      assert.ok(spawnCallLog[1].args.includes('--proxy'));
      assert.ok(!spawnCallLog[1].args.includes('--cookies'));
    });

    test('a photo post that yields only its sound fails so the next engine gets the photos', async () => {
      const soundOnly = (child, outputDir) => {
        const file = path.join(outputDir, 'sound.m4a');
        fsSync.writeFileSync(file, Buffer.alloc(2048, 1));
        child.stdout.emit('data', Buffer.from(file + '\n'));
        child.emit('close', 0);
      };
      spawnCallLog = [];
      spawnBehaviors = [soundOnly];
      const error = await downloadWithYtdlp(url, { maxSize: Infinity }).catch(caught => caught);
      assert.strictEqual(error.name, 'NetworkError');
      assert.match(error.cause.message ?? error.cause, /only the sound track/);
    });

    test('fails with a curated message when no geo proxy is set', async () => {
      spawnCallLog = [];
      spawnBehaviors = [missingCopy];
      await assert.rejects(
        () => downloadWithYtdlp(url, { maxSize: Infinity }),
        error => error.code === 'REGION_COPY_MISSING'
      );
      assert.strictEqual(spawnCallLog.length, 1);
    });

    const profile = language =>
      `<script id="__UNIVERSAL_DATA_FOR_REHYDRATION__" type="application/json">${JSON.stringify({
        __DEFAULT_SCOPE__: { 'webapp.user-detail': { userInfo: { user: { language } } } },
      })}</script>`;
    const relays = [
      {
        active: true,
        socks_name: 'br-sao-wg-socks5-201.relays.mullvad.net',
        socks_port: 1080,
        country_name: 'Brazil',
        country_code: 'br',
      },
    ];
    const withLanguage = async (language, behaviors) => {
      const originalGet = axios.get;
      axios.get = async target => ({
        data: target.includes('mullvad.net') ? relays : profile(language),
      });
      process.env.GEO_PROXY_URL = 'http://vpn:8888';
      spawnCallLog = [];
      spawnBehaviors = behaviors;
      try {
        return await downloadWithYtdlp(url, { maxSize: Infinity }).catch(caught => caught);
      } finally {
        axios.get = originalGet;
        delete process.env.GEO_PROXY_URL;
      }
    };

    describe('a post tiktok blocks from this address', () => {
      function ipBlocked(child) {
        child.stderr.emit(
          'data',
          Buffer.from(
            'ERROR: [TikTok] 7705380521676655879: Your IP address is blocked from accessing this post'
          )
        );
        child.emit('close', 1);
      }
      const viaProxy = async behaviors => {
        process.env.GEO_PROXY_URL = 'http://vpn:8888';
        spawnCallLog = [];
        spawnBehaviors = behaviors;
        try {
          return await downloadWithYtdlp(url, { maxSize: Infinity }).catch(caught => caught);
        } finally {
          delete process.env.GEO_PROXY_URL;
        }
      };

      test('is retried once through the geo proxy', async () => {
        const result = await viaProxy([ipBlocked, success]);
        assert.ok(result.size > 0);
        assert.strictEqual(spawnCallLog.length, 2);
        assert.ok(spawnCallLog[1].args.includes('--proxy'));
      });

      test("is retried from its uploader's country when the geo proxy is blocked too", async () => {
        const result = await withLanguage('pt', [ipBlocked, ipBlocked, success]);
        assert.ok(result.size > 0);
        assert.strictEqual(spawnCallLog.length, 3);
        const { args } = spawnCallLog[2];
        assert.match(args[args.indexOf('--proxy') + 1], /^socks5h:\/\/127\.0\.0\.1:\d+$/);
      });

      test("reads as gone when its uploader's country is blocked too", async () => {
        const error = await withLanguage('pt', [ipBlocked, ipBlocked, ipBlocked]);
        assert.strictEqual(error.code, 'CONTENT_GONE');
        assert.strictEqual(spawnCallLog.length, 3);
      });

      test('reads as gone when no vpn exit is in that country', async () => {
        const error = await withLanguage('ja', [ipBlocked, ipBlocked]);
        assert.strictEqual(error.code, 'CONTENT_GONE');
        assert.match(error.cause.message, /IP address is blocked.*Japan/);
        assert.strictEqual(spawnCallLog.length, 2);
      });
    });

    describe('a post tiktok shows only in its uploader country', () => {
      function crossBorder(child) {
        child.stderr.emit(
          'data',
          Buffer.from(
            'ERROR: [TikTok] 7667652642516028679: Video not available, status code 10231; please report this issue'
          )
        );
        child.emit('close', 1);
      }

      test('is retried through a vpn exit in the country its uploader language points to', async () => {
        const result = await withLanguage('pt', [crossBorder, success]);
        assert.ok(result.size > 0);
        assert.strictEqual(spawnCallLog.length, 2);
        const { args } = spawnCallLog[1];
        assert.match(args[args.indexOf('--proxy') + 1], /^socks5h:\/\/127\.0\.0\.1:\d+$/);
      });

      test('goes by where the uploader posts from before their app language', async () => {
        const post = `<script id="__UNIVERSAL_DATA_FOR_REHYDRATION__" type="application/json">${JSON.stringify(
          {
            __DEFAULT_SCOPE__: {
              'webapp.video-detail': { itemInfo: { itemStruct: { locationCreated: 'BR' } } },
            },
          }
        )}</script>`;
        const originalGet = axios.get;
        axios.get = async target => ({
          data: target.includes('mullvad.net')
            ? relays
            : target.includes('/video/') && !target.includes('7667652642516028679')
              ? post
              : profile('en'),
        });
        process.env.GEO_PROXY_URL = 'http://vpn:8888';
        spawnCallLog = [];
        spawnBehaviors = [crossBorder, success];
        probeAnswers = ['7667652642516028679\n7700000000000000001\n'];
        try {
          const result = await downloadWithYtdlp(url, { maxSize: Infinity });
          assert.ok(result.size > 0);
          assert.strictEqual(spawnCallLog.length, 2);
        } finally {
          axios.get = originalGet;
          probeAnswers = [];
          delete process.env.GEO_PROXY_URL;
        }
      });

      test('says so, instead of deleted, when no vpn exit is in that country', async () => {
        const error = await withLanguage('ja', [crossBorder]);
        assert.strictEqual(error.code, 'GEO_BLOCKED');
        assert.match(error.message, /uploader's country/);
        assert.match(error.cause.message, /available only in Japan, no vpn exit there/);
        assert.strictEqual(spawnCallLog.length, 1);
      });
    });
  });

  // yt-dlp reports an Instagram photo post as a formats problem, which read to users as a bot
  // failure on a post that simply has no video. Every production occurrence was an /p/ link.
  describe('Instagram photo posts blame the post, not the formats', () => {
    function noVideoFormats(child) {
      child.stderr.emit(
        'data',
        Buffer.from('ERROR: [Instagram] abc123: No video formats found!; please report this issue')
      );
      child.emit('close', 1);
    }

    test('an instagram /p/ permalink reports that the post has no video', async () => {
      spawnCallLog = [];
      spawnBehaviors = [noVideoFormats];

      await assert.rejects(
        () =>
          downloadWithYtdlp('https://www.instagram.com/p/DbpZVohPsMX/', {
            maxSize: Infinity,
          }),
        error => error.message === 'this post has no video in it.' && error.code === 'NO_VIDEO'
      );
    });

    test('other hosts keep the formats message', async () => {
      spawnCallLog = [];
      spawnBehaviors = [noVideoFormats];

      await assert.rejects(
        () =>
          downloadWithYtdlp('https://youtu.be/no-formats', {
            maxSize: Infinity,
          }),
        error => error.message === 'no downloadable video formats found'
      );
    });
  });

  describe('failures yt-dlp names get a reason instead of the catch-all', () => {
    function failsWith(text) {
      return child => {
        child.stderr.emit('data', Buffer.from(text));
        child.emit('close', 1);
      };
    }

    const cases = [
      [
        'ERROR: [youtube] abc: Join this channel to get access to members-only content',
        'https://youtu.be/members',
        'this video is members-only',
      ],
      [
        'ERROR: [TikTok] 123: Your IP address is blocked from accessing this post',
        'https://www.tiktok.com/@a/video/123',
        'this post is unavailable, it may be deleted or private',
      ],
      [
        'ERROR: [facebook] 123: Cannot parse data; please report this issue',
        'https://www.facebook.com/watch/?v=123',
        'facebook.com changed its page and cannot be read yet.',
      ],
      [
        'ERROR: Unsupported URL: https://www.tiktok.com/discover/thing',
        'https://www.tiktok.com/discover/thing',
        'this link is not a downloadable video page.',
        'YTDLP_UNSUPPORTED_URL',
      ],
      [
        'ERROR: [MedalTV] abc: Unable to download JSON metadata: HTTP Error 403: Forbidden',
        'https://medal.tv/games/x/clips/abc',
        'this post was only just published and is not downloadable yet, try again in a minute.',
        'CLIP_NOT_PUBLISHED',
      ],
    ];

    for (const [stderr, url, expected, code] of cases) {
      test(expected, async () => {
        spawnCallLog = [];
        spawnBehaviors = [failsWith(stderr)];

        await assert.rejects(
          () => downloadWithYtdlp(url, { maxSize: Infinity }),
          error => error.message === expected && (!code || error.code === code)
        );
      });
    }

    test('a video youtube removed for a policy violation is gone, with no retry', async () => {
      spawnCallLog = [];
      spawnBehaviors = [
        failsWith(
          "ERROR: [youtube] abc: This video has been removed for violating YouTube's policy on violent or graphic content"
        ),
        success,
      ];

      await assert.rejects(
        () => downloadWithYtdlp('https://youtu.be/removed', { maxSize: Infinity }),
        error => error.code === 'CONTENT_GONE'
      );
      assert.strictEqual(spawnCallLog.length, 1);
    });

    test('a sign-in demand is retried once before it reaches the user', async () => {
      spawnCallLog = [];
      spawnBehaviors = [failsWith('ERROR: [youtube] abc: Please sign in. Use --cookies'), success];

      const result = await downloadWithYtdlp('https://youtu.be/signin', {
        maxSize: Infinity,
      });
      assert.ok(result);
      assert.strictEqual(spawnCallLog.length, 2);
    });

    for (const apostrophe of ["'", '’']) {
      test(`a bot challenge with ${apostrophe} switches to the signed-in client`, async () => {
        spawnCallLog = [];
        spawnBehaviors = [
          failsWith(`ERROR: [youtube] abc: Sign in to confirm you${apostrophe}re not a bot.`),
          success,
        ];

        const result = await downloadWithYtdlp('https://youtu.be/challenge', {
          maxSize: Infinity,
        });
        assert.ok(result.size > 0);
        assert.strictEqual(spawnCallLog.length, 2);
        assert.ok(spawnCallLog[0].args.includes('youtube:player_client=default'));
        assert.ok(spawnCallLog[1].args.includes('youtube:player_client=web_embedded,default'));
      });
    }
  });

  describe('a site gronka does not list', () => {
    const url = 'https://unlisted-site.invalid/watch/1';
    const failsWith = text => child => {
      child.stderr.emit('data', Buffer.from(text));
      child.emit('close', 1);
    };

    test('goes to yt-dlp with the generic extractor still off', async () => {
      spawnCallLog = [];
      spawnBehaviors = [success];
      const result = await acquireMedia(url, { urlOnly: false });
      assert.strictEqual(result.downloadMethod, 'ytdlp');
      const args = spawnCallLog[0].args;
      assert.strictEqual(args[args.indexOf('--ies') + 1], 'default,-generic');
    });

    test('a site failure reads as unsupported and keeps the real reason', async () => {
      spawnCallLog = [];
      spawnBehaviors = Array(4).fill(
        failsWith('ERROR: [Foo] 1: Unable to download webpage: HTTP Error 403: Forbidden')
      );
      const error = await acquireMedia(url, { urlOnly: false }).catch(caught => caught);
      assert.strictEqual(error.name, 'ValidationError');
      assert.strictEqual(error.code, 'UNLISTED_SITE');
      assert.match(error.trail[0].error, /HTTP Error 403/);
      assert.ok(error.cause);
    });

    test('a link no extractor knows says the site is not supported', async () => {
      spawnCallLog = [];
      spawnBehaviors = [
        failsWith('ERROR: Unsupported URL: https://unlisted-site.invalid/watch/1'),
        failsWith("[gallery-dl][error] Unsupported URL 'https://unlisted-site.invalid/watch/1'"),
      ];
      const error = await acquireMedia(url, { urlOnly: false }).catch(caught => caught);
      assert.strictEqual(error.code, 'UNLISTED_SITE');
      assert.deepStrictEqual(
        error.trail.map(t => t.step),
        ['yt-dlp', 'gallery-dl', 'direct file']
      );
    });

    test("the user's own problem keeps its message", async () => {
      spawnCallLog = [];
      spawnBehaviors = [
        failsWith('ERROR: Unsupported URL: https://unlisted-site.invalid/watch/1'),
        failsWith('[unlisted][error] AuthRequired: login required'),
      ];
      const error = await acquireMedia(url, { urlOnly: false }).catch(caught => caught);
      assert.match(error.message, /logged in accounts/);
    });
  });

  describe('live streams', () => {
    const prints = line => child => {
      child.stdout.emit('data', Buffer.from(`${line}\n`));
      child.emit('close', 0);
    };

    test('a stream the live filter skips is refused as live, in one run', async () => {
      spawnCallLog = [];
      spawnBehaviors = [prints('gronka-live-status:is_live')];
      await assert.rejects(
        () => downloadWithYtdlp('https://www.youtube.com/live/abc', { maxSize: Infinity }),
        error => error.code === 'STREAM_IS_LIVE'
      );
      assert.strictEqual(spawnCallLog.length, 1);
      const { args } = spawnCallLog[0];
      assert.strictEqual(
        args[args.indexOf('--match-filter') + 1],
        '!is_live & live_status!=?is_upcoming',
        'the `?` must sit on the operator, or yt-dlp drops every site that reports no live_status'
      );
    });

    test('a post yt-dlp finds no video in is not blamed on a live stream', async () => {
      spawnCallLog = [];
      spawnBehaviors = [prints('gronka-live-status:NA')];
      await assert.rejects(
        () => downloadWithYtdlp('https://imgur.com/gallery/photos', { maxSize: Infinity }),
        error =>
          error.code === 'NO_VIDEO' && /no video entries/.test(error.cause?.message ?? error.cause)
      );
    });

    test('a set or playlist link downloads its first entry, not every track', async () => {
      spawnCallLog = [];
      spawnBehaviors = [success];
      await downloadWithYtdlp('https://soundcloud.com/nasa/sets/sounds-of-the-sea', {
        maxSize: Infinity,
      });
      const { args } = spawnCallLog[0];
      assert.strictEqual(args[args.indexOf('--playlist-items') + 1], '1');
    });

    test('the format selector accepts formats that report no height', async () => {
      spawnCallLog = [];
      spawnBehaviors = [success];

      await downloadWithYtdlp('https://gif.fxtwitter.com/tweet_video/HNOvuGAXoAAAIQO.webp', {
        maxSize: Infinity,
      });

      const downloadArgs = spawnCallLog[0].args;
      const format = downloadArgs[downloadArgs.indexOf('-f') + 1];
      assert.ok(!/height<=\d/.test(format), `format selector must use height<=?N, got: ${format}`);
      assert.ok(format.includes('height<=?1080'), `expected a 1080p cap, got: ${format}`);
    });
  });

  describe('Medal API refusing a clip', () => {
    const url = 'https://medal.tv/games/roblox/clips/nS7VCha8OL5ss9IbW?invite=cr-x';
    let apiCalls;
    const withForbiddenApi = async run => {
      const originalGet = axios.get;
      apiCalls = 0;
      axios.get = async () => {
        apiCalls++;
        throw Object.assign(new Error('Request failed with status code 403'), {
          config: { method: 'get', url: 'https://medal.tv/api/content/nS7VCha8OL5ss9IbW' },
          response: { status: 403 },
        });
      };
      try {
        return await run();
      } finally {
        axios.get = originalGet;
      }
    };

    test('a 403 that outlasts the publish wait falls back to yt-dlp', async () => {
      spawnCallLog = [];
      spawnBehaviors = [success];
      const result = await withForbiddenApi(() => acquireMedia(url, { urlOnly: false }));
      assert.strictEqual(apiCalls, 6);
      assert.strictEqual(result.downloadMethod, 'ytdlp');
      assert.ok(spawnCallLog[0].args.includes(url));
    });

    test('when yt-dlp is refused too, the failure records both attempts', async () => {
      spawnCallLog = [];
      spawnBehaviors = [
        child => {
          child.stderr.emit(
            'data',
            Buffer.from(
              'ERROR: [MedalTV] nS7VCha8OL5ss9IbW: Unable to download JSON metadata: HTTP Error 403: Forbidden\n'
            )
          );
          child.emit('close', 1);
        },
      ];
      const error = await withForbiddenApi(() => acquireMedia(url, { urlOnly: false })).catch(
        caught => caught
      );
      assert.strictEqual(error.code, 'CLIP_NOT_PUBLISHED');
      assert.deepStrictEqual(error.trail, [
        { step: 'medal', error: 'GET medal.tv/api/content/nS7VCha8OL5ss9IbW HTTP 403' },
        {
          step: 'yt-dlp',
          error:
            'yt-dlp: ERROR: [MedalTV] nS7VCha8OL5ss9IbW: Unable to download JSON metadata: HTTP Error 403: Forbidden',
        },
      ]);
    });
  });
}
