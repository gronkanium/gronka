import { spawn, execFile } from 'child_process';
import { promisify } from 'util';
import fsSync from 'fs';
import os from 'os';
import path from 'path';
import { createLogger } from './logger.js';
import {
  NetworkError,
  ValidationError,
  withCause,
  describeCause,
  contentGone,
  notPublishedYet,
  timedOut,
} from './errors.js';
import { trimVideo } from './video-processor/trim-video.js';
import { DEFAULT_YTDLP_FORMAT } from './config.js';
import {
  fromPath,
  tempDir,
  tempPath,
  jobSignal,
  jobRemainingMs,
  watchDirSize,
  typeForExtension,
} from './media-file.js';
import { maxDownloadBytes, tooLarge } from './size-limit.js';
import { hostOf, hostUnder } from './url-host.js';
import { sitesFor, siteHosts } from '../core/sites.js';
import { isInstagramPostUrl, isInstagramReelUrl } from './instagram.js';
import { exitRelay, relayForwarder } from './geo-exit.js';
import { fetchPage } from './ssrf-guard.js';

const logger = createLogger('ytdlp');
const countryName = new Intl.DisplayNames(['en'], { type: 'region' });
const execFileAsync = promisify(execFile);
const SAVE_FAILURE_MESSAGE = 'the download finished but the file could not be saved, try again.';
const LIVE_MARK = 'gronka-live-status:';

// yt-dlp rewrites its jar after every run, so it gets a private copy and the mounted one stays read-only.
let jarCopy = null;
function privateJar(source, stats) {
  if (jarCopy?.mtimeMs !== stats.mtimeMs || jarCopy.source !== source) {
    const dir = jarCopy?.dir ?? fsSync.mkdtempSync(path.join(os.tmpdir(), 'ytdlp-jar-'));
    const file = path.join(dir, 'cookies.txt');
    fsSync.copyFileSync(source, file);
    fsSync.chmodSync(file, 0o600);
    jarCopy = { dir, file, source, mtimeMs: stats.mtimeMs };
  }
  return jarCopy.file;
}

// Optional --cookies args for yt-dlp
export function getCookieArgs(url = null, signedIn = false) {
  // Signed-in YouTube gets ads, and yt-dlp waits ~5 s for each to be skippable: only sign in when asked.
  if (url && isYouTubeUrl(url) && !signedIn) return [];
  const cookiesPath = process.env.YTDLP_COOKIES_PATH;
  if (!cookiesPath) {
    return [];
  }
  try {
    // A missing host file makes Docker mount a directory in its place - isFile() guards that.
    const stats = fsSync.statSync(cookiesPath);
    if (stats.isFile()) {
      return ['--cookies', privateJar(cookiesPath, stats)];
    }
  } catch {
    // File not present; proceed without cookies.
  }
  return [];
}

// yt-dlp echoes a cookie line it cannot parse, value included, even under --no-warnings.
const COOKIE_LINE_WARNING = /skipping cookie file entry/i;
export const stripCookieLines = output =>
  output
    .split('\n')
    .filter(line => !COOKIE_LINE_WARNING.test(line))
    .join('\n');

// yt-dlp's own ERROR line, else the last thing it said.
function ytdlpReason(output, code) {
  const lines = stripCookieLines(output)
    .split('\n')
    .map(line => line.trim())
    .filter(Boolean);
  const line = lines.findLast(l => l.startsWith('ERROR:')) ?? lines.at(-1);
  return line ? line.slice(0, 300) : `exit ${code} with no output`;
}

export class YtdlpRateLimitError extends NetworkError {
  constructor(message, retryAfter = null) {
    super(message);
    this.name = 'YtdlpRateLimitError';
    this.retryAfter = retryAfter;
  }
}

const hostIn = (url, hosts) => hostUnder(hostOf(url), hosts);

export function isYouTubeUrl(url) {
  return hostIn(url, siteHosts('youtube'));
}

// Signed-in requests get ads and a ~5 s wait, so web_embedded (needs bun + yt-dlp-ejs) is sign-in only.
export function getYouTubeArgs(url, signedIn = false) {
  if (!isYouTubeUrl(url)) return [];
  const clients = signedIn ? 'web_embedded,default' : 'default';
  return ['--js-runtimes', 'bun', '--extractor-args', `youtube:player_client=${clients}`];
}

// These reject yt-dlp's own TLS fingerprint (403, or Facebook's "Cannot parse data" once logged in); curl-cffi passes as Chrome.
const IMPERSONATE_HOSTS = siteHosts('rumble', 'pornhub', 'facebook', 'hentaihaven', 'thisvid');

function isRedditManifest(url) {
  try {
    const parsed = new URL(url);
    return (
      parsed.protocol === 'https:' &&
      parsed.hostname === 'v.redd.it' &&
      !parsed.port &&
      !parsed.username &&
      !parsed.password &&
      /^\/[a-z0-9]+\/HLSPlaylist\.m3u8$/.test(parsed.pathname)
    );
  } catch {
    return false;
  }
}

// Our own extractors for pages yt-dlp has none for (scripts/ytdlp-plugins/gronka/yt_dlp_plugins/extractor).
const PLUGIN_DIR = path.join(import.meta.dir, '../../scripts/ytdlp-plugins');

export function getSiteArgs(url, viaGeoProxy = false, exitProxy = null) {
  const geoProxy = process.env.GEO_PROXY_URL;
  const site = YTDLP_SITES.find(s => hostIn(url, s.hosts));
  const proxy = exitProxy ?? (geoProxy && (site?.geoBlocked || viaGeoProxy) ? geoProxy : null);
  return [
    // Generic only where a site asks for it, or for Reddit's native manifests.
    '--ies',
    isRedditManifest(url) ? 'default' : (site?.ies ?? 'default,-generic'),
    ...(hostIn(url, IMPERSONATE_HOSTS) ? ['--impersonate', 'chrome'] : []),
    // One fragment at a time crawls through the tunnel (xHamster 223 KB/s vs 1.4 MB/s at 8).
    ...(proxy ? ['--proxy', proxy, '-N', '8'] : []),
    ...(site?.args ?? []),
    '--plugin-dirs',
    PLUGIN_DIR,
  ];
}

// --no-playlist only picks the video out of a watch?v=&list= link; a bare set or album would download every entry.
export const ONE_ITEM = ['--no-playlist', '--playlist-items', '1'];

const siteLabel = url => getYtdlpSite(url) ?? hostOf(url) ?? 'this site';

const YTDLP_SITES = sitesFor('ytdlp');

export function getYtdlpSite(url) {
  try {
    const hostname = hostOf(url);
    for (const site of YTDLP_SITES) {
      if (hostUnder(hostname, site.hosts)) {
        return site.name;
      }
    }
    return null;
  } catch {
    return null;
  }
}

export function canonicalYtdlpUrl(url) {
  const shorty = /^https?:\/\/(?:[\w-]+\.)?pornhub\.com\/shorties\/(\w+)/i.exec(url);
  if (shorty) return `https://www.pornhub.com/view_video.php?viewkey=${shorty[1]}`;
  return url;
}

const noVideo = () => new NetworkError('this post has no video in it.', 'NO_VIDEO');

const streamIsLive = () =>
  new ValidationError('this stream is still live, try again once it has ended.', 'STREAM_IS_LIVE');

const regionCopyMissing = url =>
  hostIn(url, siteHosts('tiktok')) &&
  new NetworkError("tiktok isn't serving this video's file right now.", 'REGION_COPY_MISSING');

// What a failed yt-dlp run said, in order: the first pattern that matches and returns an error wins.
const FAILURES = [
  [
    /HTTP Error 429|Too Many Requests/,
    url =>
      new YtdlpRateLimitError(
        `${siteLabel(url)} is rate limiting downloads right now, try again in a few minutes.`,
        5 * 60 * 1000
      ),
  ],
  [
    /not made this video available in your country|not available from your location/i,
    (url, run, output) =>
      Object.assign(
        new NetworkError("the uploader blocked this video in the bot's country.", 'GEO_BLOCKED'),
        { countries: /This video is available in ([^.]+)\./.exec(output)?.[1].split(', ') ?? [] }
      ),
  ],
  [
    /Video unavailable|video is unavailable|Private video|This video is private|has been removed|no longer available|does not exist/,
    () => contentGone(),
  ],
  [
    /Sign in to confirm your age/,
    () => new NetworkError('video requires age verification', 'AGE_RESTRICTED'),
  ],
  [
    /members-only|Join this channel to get access/i,
    () => new NetworkError('this video is members-only'),
  ],
  [
    /Sign in to confirm you['’]re not a bot|Please sign in/i,
    url =>
      new NetworkError(
        `${siteLabel(url)} is asking this server to sign in, this is usually temporary.`,
        'YTDLP_RETRYABLE'
      ),
  ],
  [
    /Unable to connect to proxy|ProxyError|proxy.*(refused|timed out)/i,
    url =>
      new NetworkError(
        `${siteLabel(url)} downloads go through a vpn that is not reachable right now, try again later.`
      ),
  ],
  // TikTok refuses some posts to one address only, so the vpn gets a try before they read as gone.
  [
    /Your IP address is blocked/,
    (url, { viaGeoProxy }) => process.env.GEO_PROXY_URL && !viaGeoProxy && regionCopyMissing(url),
  ],
  // TikTok's cross_border_violation: the post shows only in its uploader's country.
  [
    /status code 10231/,
    () =>
      Object.assign(
        new NetworkError("tiktok only shows this post in its uploader's country.", 'GEO_BLOCKED'),
        { countries: [] }
      ),
  ],
  // Deleted posts and posts locked to one country read the same here; the uploader's country tells.
  [/Your IP address is blocked/, () => Object.assign(contentGone(), { countries: [] })],
  [/status code 102\d\d/i, () => contentGone()],
  // TikTok US storage is missing some videos its global CDN still serves.
  [/unable to download video data: HTTP Error 404/, regionCopyMissing],
  // Medal answers 403 until a fresh clip finishes publishing, usually within a minute.
  [/HTTP Error 403/, url => hostIn(url, siteHosts('medal')) && notPublishedYet()],
  // Reddit's video storage answers 403, not 404, for a video it no longer has.
  [/Unable to download webpage: HTTP Error 403/, url => isRedditManifest(url) && contentGone()],
  [/may still be uploading or processing/, () => notPublishedYet()],
  // A 404 from an API can be the site moving it; a 410 is the post gone either way.
  [
    /Unable to download (webpage: HTTP Error (404|410)|JSON metadata: HTTP Error 410)/,
    () => contentGone(),
  ],
  [
    /Cannot parse data/,
    url => new NetworkError(`${siteLabel(url)} changed its page and cannot be read yet.`),
  ],
  [
    /Unsupported URL|No suitable extractor found/,
    () =>
      new ValidationError('this link is not a downloadable video page.', 'YTDLP_UNSUPPORTED_URL'),
  ],
  [
    /is not a valid URL/,
    url => new ValidationError(`invalid ${siteLabel(url)} URL`, 'YTDLP_INVALID_URL'),
  ],
  [/There is no video in this post|No video could be found in this tweet/, noVideo],
  // Instagram reports photo posts this way too; a reel is always video.
  [
    /No video formats found/,
    url =>
      isInstagramPostUrl(url) && !isInstagramReelUrl(url)
        ? noVideo()
        : new NetworkError('no downloadable video formats found'),
  ],
  [/larger than max-filesize/i, (url, { maxSize }) => tooLarge(maxSize)],
  [
    /BounceDeleted|tweet (was )?(deleted|not found|unavailable)|account is no longer available|account .*(suspended|deactivated|terminated)/i,
    () => contentGone(),
  ],
  // Before the 'protected' check below, which is about protected X accounts.
  [
    /DRM protected/i,
    () =>
      new ValidationError(
        "the site only streams this one encrypted (drm), so it can't be downloaded.",
        'DRM_PROTECTED'
      ),
  ],
  [
    /requires authentication|protected|login required|Requested content is not available/,
    () => new NetworkError('this post is private and cannot be downloaded'),
  ],
];

// Never surface raw yt-dlp stderr to users; the caller logs it in full.
export function classifyYtdlpFailure(output, url, run = {}) {
  for (const [pattern, toError] of FAILURES) {
    const error = pattern.test(output) && toError(url, run, output);
    if (error) return error;
  }
  return new NetworkError(`could not download this ${siteLabel(url)} link.`, 'YTDLP_UNKNOWN');
}

function executeYtdlp(
  url,
  outputDir,
  {
    quality,
    // A job's deadline is the limit; slow hosts (~300 KB/s) need longer than 5 minutes for 100MB.
    timeout = Number.isFinite(jobRemainingMs()) ? jobRemainingMs() : 300_000,
    startTime = null,
    duration = null,
    maxSize,
    signedIn = false,
    viaGeoProxy = false,
    exitProxy = null,
    infoJson = null,
  } = {}
) {
  return new Promise((resolve, reject) => {
    const outputTemplate = path.join(outputDir, '%(title)s.%(ext)s');

    const args = [
      '--ignore-config',
      ...ONE_ITEM,
      '--no-warnings',
      '--quiet',
      '--no-progress',
      // The session cookies pin TikTok to its US CDN even through the proxy.
      ...(viaGeoProxy ? [] : getCookieArgs(url, signedIn)),
      ...getYouTubeArgs(url, signedIn),
      ...getSiteArgs(url, viaGeoProxy, exitProxy),
      '-f',
      quality,
      '--merge-output-format',
      'mp4',
      // A live stream would record until a limit cut it off. `!=?` lets sites with no live_status through.
      '--match-filter',
      '!is_live & live_status!=?is_upcoming',
      // The filter's skip is silent under --quiet; this prints before it, so the skip can be named.
      '--print',
      `pre_process:${LIVE_MARK}%(live_status)s`,
    ];

    // Not for clips: with --download-sections yt-dlp checks the limit against the whole video.
    if (Number.isFinite(maxSize) && startTime === null && duration === null) {
      const maxMb = Math.max(1, Math.floor(maxSize / (1024 * 1024)));
      args.push('--max-filesize', `${maxMb}M`);
    }

    // use yt-dlp's --download-sections to download ONLY the requested segment
    // this prevents downloading huge files when user only wants a small clip
    if (startTime !== null || duration !== null) {
      const start = startTime || 0;
      const end = duration !== null ? start + duration : 'inf';
      args.push('--download-sections', `*${start}-${end}`);
      args.push('--force-keyframes-at-cuts'); // cleaner segment extraction
    }

    args.push(
      '-o',
      outputTemplate,
      '--restrict-filenames',
      '--print',
      'after_move:filepath',
      ...(infoJson ? ['--load-info-json', infoJson] : ['--', url])
    );

    logger.debug(`Executing yt-dlp with args: ${args.join(' ')}`);

    const signal = jobSignal();
    const ytdlp = spawn('yt-dlp', args, {
      signal,
      // A group of its own, so a kill also reaches the ffmpeg it runs for --download-sections.
      detached: true,
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    const killTree = () => {
      try {
        process.kill(-ytdlp.pid, 'SIGKILL');
      } catch {
        // Already gone.
      }
    };
    signal?.addEventListener('abort', killTree);

    let stdout = '';
    let stderr = '';

    ytdlp.stdout.on('data', data => {
      stdout += data.toString();
    });

    ytdlp.stderr.on('data', data => {
      stderr += data.toString();
    });

    // --max-filesize can't bound section downloads or streams of unknown size; the disk can.
    // Twice the limit leaves room for the video and audio parts beside their merge.
    let overSize = false;
    let stalled = false;
    // Only sections: aria2c preallocates whole files, so a healthy download can look idle.
    const sections = startTime !== null || duration !== null;
    const stopWatch = watchDirSize(
      outputDir,
      maxSize * 2,
      () => {
        overSize = true;
        killTree();
      },
      sections &&
        (() => {
          stalled = true;
          killTree();
        })
    );

    const timeoutId = setTimeout(() => {
      stopWatch();
      killTree();
      reject(timedOut(`yt-dlp: timed out after ${timeout / 1000}s`));
    }, timeout);

    ytdlp.on('close', code => {
      clearTimeout(timeoutId);
      stopWatch();
      signal?.removeEventListener('abort', killTree);
      const rejectWith = (error, detail) =>
        reject(withCause(error, `yt-dlp: ${detail ?? ytdlpReason(stderr || stdout, code)}`));

      if (overSize) {
        rejectWith(tooLarge(maxSize), `stopped at over ${maxSize * 2} bytes on disk`);
        return;
      }
      if (stalled) {
        reject(timedOut('yt-dlp: the clip download stopped writing for 3 minutes'));
        return;
      }

      if (code === 0) {
        const combinedOutput = stdout + stderr;

        // --max-filesize aborts print to stderr even under --quiet ("File is larger than
        // max-filesize ... Aborting"), so this loud path catches the size cap.
        if (/larger than max-filesize/i.test(combinedOutput)) {
          rejectWith(tooLarge(maxSize));
          return;
        }

        // yt-dlp prints the output file path via --print after_move:filepath
        // Filter out any progress messages and get only valid file paths
        const lines = stdout
          .trim()
          .split('\n')
          .map(line => line.trim())
          .filter(line => {
            return (
              line.length > 0 &&
              !line.startsWith('[download]') &&
              !line.includes('ETA') &&
              !line.includes('MiB') &&
              !line.includes('KiB') &&
              !line.includes('%') &&
              (line.startsWith('/') || line.startsWith('./') || line.includes(outputDir))
            );
          });

        const outputPath = lines.length > 0 ? lines[lines.length - 1] : null;

        if (outputPath && outputPath.length > 0) {
          try {
            const stats = fsSync.statSync(outputPath);
            if (stats.isFile()) {
              // Check for minimum file size - a valid video should be at least 1KB
              // A 200-byte file is just container headers with no actual video data
              const MIN_VALID_VIDEO_SIZE = 1024; // 1KB minimum
              if (stats.size < MIN_VALID_VIDEO_SIZE) {
                logger.error(
                  `yt-dlp produced a suspiciously small file (${stats.size} bytes), likely a failed segment download`
                );
                rejectWith(
                  new NetworkError('yt-dlp segment download failed: output file too small')
                );
                return;
              }
              logger.debug(`yt-dlp download complete: ${outputPath} (${stats.size} bytes)`);
              resolve(outputPath);
            } else {
              rejectWith(new NetworkError(SAVE_FAILURE_MESSAGE), 'output path is not a file');
            }
          } catch (statError) {
            const files = fsSync.readdirSync(outputDir);
            if (files.length > 0) {
              const actualPath = path.join(outputDir, files[0]);
              const fallbackStats = fsSync.statSync(actualPath);
              const MIN_VALID_VIDEO_SIZE = 1024;
              if (fallbackStats.size < MIN_VALID_VIDEO_SIZE) {
                logger.error(
                  `yt-dlp produced a suspiciously small file (${fallbackStats.size} bytes), likely a failed segment download`
                );
                rejectWith(
                  new NetworkError('yt-dlp segment download failed: output file too small')
                );
                return;
              }
              logger.debug(
                `yt-dlp download complete (found file): ${actualPath} (${fallbackStats.size} bytes)`
              );
              resolve(actualPath);
            } else {
              logger.error(`yt-dlp output file not found at ${outputPath}: ${statError.message}`);
              rejectWith(
                new NetworkError(SAVE_FAILURE_MESSAGE),
                `exit 0 but no output file at ${outputPath}: ${statError.message}`
              );
            }
          }
        } else {
          try {
            const files = fsSync.readdirSync(outputDir);
            if (files.length > 0) {
              const actualPath = path.join(outputDir, files[0]);
              const fallbackStats = fsSync.statSync(actualPath);
              const MIN_VALID_VIDEO_SIZE = 1024;
              if (fallbackStats.size < MIN_VALID_VIDEO_SIZE) {
                logger.error(
                  `yt-dlp produced a suspiciously small file (${fallbackStats.size} bytes), likely a failed segment download`
                );
                rejectWith(
                  new NetworkError('yt-dlp segment download failed: output file too small')
                );
                return;
              }
              logger.debug(
                `yt-dlp download complete (fallback): ${actualPath} (${fallbackStats.size} bytes)`
              );
              resolve(actualPath);
            } else if (new RegExp(`${LIVE_MARK}is_(live|upcoming)`).test(stdout)) {
              rejectWith(streamIsLive(), 'exit 0 with no file: the live stream filter skipped it');
            } else {
              // A post with no video (an Imgur photo album) is a playlist of zero items to yt-dlp.
              rejectWith(noVideo(), 'exit 0 with no file: yt-dlp found no video entries');
            }
          } catch (readError) {
            logger.error(
              `yt-dlp did not return output file path and could not read output directory: ${readError.message}`
            );
            rejectWith(
              new NetworkError(SAVE_FAILURE_MESSAGE),
              `exit 0 and the output dir is unreadable: ${readError.message}`
            );
          }
        }
      } else {
        const errorOutput = stripCookieLines(stderr || stdout);
        logger.error(`yt-dlp failed with code ${code}: ${errorOutput}`);

        rejectWith(classifyYtdlpFailure(errorOutput, url, { maxSize, viaGeoProxy }));
      }
    });

    ytdlp.on('error', err => {
      clearTimeout(timeoutId);
      stopWatch();
      if (err.code === 'ENOENT') {
        reject(
          withCause(
            new NetworkError('video downloads are unavailable right now'),
            'yt-dlp: not installed or not on PATH'
          )
        );
      } else {
        logger.error(`yt-dlp process error: ${err.message}`);
        reject(
          withCause(
            new NetworkError('the download failed. please try again later.'),
            `yt-dlp: could not run: ${err.message}`
          )
        );
      }
    });
  });
}

// An ISP's Google cache answers only that ISP's customers; a media URL's `mn` list ends with Google's own node.
export function googleNode(mediaUrl) {
  const parsed = URL.parse(mediaUrl ?? '');
  const [rr, node] = parsed?.hostname.split('---') ?? [];
  const nodes = parsed?.searchParams.get('mn')?.split(',') ?? [];
  if (!node?.endsWith('.googlevideo.com') || nodes.length < 2) return mediaUrl;
  parsed.hostname = `${rr}---${nodes.at(-1)}.googlevideo.com`;
  return parsed.href;
}

async function youtubeInfoVia(url, exitProxy) {
  const { stdout } = await execFileAsync(
    'yt-dlp',
    ['--ignore-config', '-J', ...ONE_ITEM, '--no-warnings', ...getYouTubeArgs(url)].concat([
      '--proxy',
      exitProxy,
      '--',
      url,
    ]),
    { timeout: 60_000, maxBuffer: 50 * 1024 * 1024, signal: jobSignal() }
  );
  const info = JSON.parse(stdout);
  // HLS segment lists name the cache node too and can't be re-pointed, so only direct formats stay.
  info.formats = (info.formats ?? [])
    .filter(format => format.protocol === 'https')
    .map(format => ({ ...format, url: googleNode(format.url) }));
  const file = await tempPath('.json');
  fsSync.writeFileSync(file, JSON.stringify(info));
  return file;
}

// A cross-border post hides where it was made, so the uploader's other posts say; app language is the fallback.
async function tiktokUploaderCountry(url) {
  const handle = /tiktok\.com\/@([\w.-]+)\//i.exec(url)?.[1];
  if (!handle) return null;
  const profile = `https://www.tiktok.com/@${handle}`;
  const scope = async page => {
    const { data } = await fetchPage(page, { failMessage: 'the uploader page could not be read' });
    const state = /id="__UNIVERSAL_DATA_FOR_REHYDRATION__"[^>]*>([^<]+)/.exec(data)?.[1];
    return state ? JSON.parse(state).__DEFAULT_SCOPE__ : null;
  };
  const { stdout } = await execFileAsync(
    'yt-dlp',
    ['--ignore-config', '--flat-playlist', '-I', '1:3', '--print', 'id', '--', profile],
    { timeout: 60_000, signal: jobSignal() }
  ).catch(error => {
    logger.warn(`Could not list @${handle}'s posts: ${describeCause(error)}`);
    return { stdout: '' };
  });
  const locked = /\/video\/(\d+)/.exec(url)?.[1];
  for (const id of stdout.split('\n').filter(id => /^\d+$/.test(id) && id !== locked)) {
    const made = (await scope(`${profile}/video/${id}`))?.['webapp.video-detail']?.itemInfo
      ?.itemStruct?.locationCreated;
    if (made) return countryName.of(made);
  }
  const language = (await scope(profile))?.['webapp.user-detail']?.userInfo?.user?.language;
  const region = language && new Intl.Locale(language).maximize().region;
  return region ? countryName.of(region) : null;
}

// The vpn's own exit when the video names no country, else a Mullvad relay in one it allows.
async function viaAllowedCountry(url, outputDir, options, error) {
  const retry = extra => executeYtdlp(url, outputDir, { ...options, viaGeoProxy: true, ...extra });
  if (hostIn(url, siteHosts('tiktok'))) {
    const country = await tiktokUploaderCountry(url).catch(lookupError => {
      logger.warn(`No TikTok uploader country: ${describeCause(lookupError)}`);
      return null;
    });
    error.countries = country ? [country] : [];
  } else if (!error.countries.length) return retry();
  const relay = await exitRelay(error.countries).catch(relayError => {
    logger.warn(`No vpn relay list: ${describeCause(relayError)}`);
    return null;
  });
  if (!relay) {
    const where = error.countries.join(', ') || 'an unknown country';
    throw withCause(
      error,
      `${error.cause?.message}; available only in ${where}, no vpn exit there`
    );
  }
  logger.warn(`Region-blocked, retrying through ${relay.host} (${relay.country})`);
  const exit = await relayForwarder(relay, process.env.GEO_PROXY_URL);
  try {
    const infoJson = isYouTubeUrl(url) ? await youtubeInfoVia(url, exit.url) : null;
    return await retry({ exitProxy: exit.url, infoJson });
  } finally {
    exit.close();
  }
}

// One retry, only for the catch-all bucket and YTDLP_RETRYABLE: YouTube hiccups clear in seconds.
async function executeYtdlpWithRetry(url, outputDir, options) {
  try {
    return await executeYtdlp(url, outputDir, options);
  } catch (error) {
    if (isYouTubeUrl(url) && ['AGE_RESTRICTED', 'YTDLP_RETRYABLE'].includes(error.code)) {
      logger.debug(`YouTube asked to sign in, retrying signed in: ${url}`);
      return await executeYtdlp(url, outputDir, { ...options, signedIn: true });
    }
    // --download-sections crashes behind the proxy; the caller's full download + trim retries it.
    const trimming = options.startTime != null || options.duration != null;
    if (error.code === 'REGION_COPY_MISSING' && process.env.GEO_PROXY_URL && !trimming) {
      logger.warn(`No local copy of this video, retrying through the geo proxy: ${url}`);
      return await executeYtdlp(url, outputDir, { ...options, viaGeoProxy: true }).catch(
        blocked => {
          if (!blocked.countries) throw blocked;
          return viaAllowedCountry(url, outputDir, options, blocked);
        }
      );
    }
    if (error.code === 'GEO_BLOCKED' && process.env.GEO_PROXY_URL && !trimming) {
      return await viaAllowedCountry(url, outputDir, options, error);
    }
    if (error.code !== 'YTDLP_UNKNOWN' && error.code !== 'YTDLP_RETRYABLE') {
      throw error;
    }
    logger.warn(`yt-dlp generic failure, retrying once after a short delay: ${url}`);
    await new Promise(resolve => setTimeout(resolve, 2000));
    return await executeYtdlp(url, outputDir, options);
  }
}

// Resolved without cookies so no link we hand out is tied to our sessions, and http(s) only
// because a proxy can pass a file through but cannot stitch HLS/DASH fragments.
export async function getStreamInfo(rawUrl, timeout = 30000) {
  const url = canonicalYtdlpUrl(rawUrl);
  const args = [
    '--ignore-config',
    '-J',
    ...ONE_ITEM,
    '--no-warnings',
    ...getYouTubeArgs(url),
    ...getSiteArgs(url),
    '-S',
    'res:1080,ext:mp4:m4a',
    '-f',
    'b[protocol^=http][vcodec!=none][acodec!=none]/bv*[protocol^=http]+ba[protocol^=http]/b*[protocol^=http]',
    '--',
    url,
  ];
  const { stdout } = await execFileAsync('yt-dlp', args, {
    timeout,
    maxBuffer: 64 * 1024 * 1024,
    signal: jobSignal(),
  });
  const info = JSON.parse(stdout);
  const formats = info.requested_formats ?? [info];
  if (!formats.every(f => f.url && /^https?$/.test(f.protocol))) {
    return null;
  }
  return {
    title: info.title || 'video',
    ext: info.ext || 'mp4',
    parts: formats.map(f => ({
      url: f.url,
      headers: f.http_headers ?? {},
      ext: f.ext,
      kind:
        f.vcodec === 'none' || (!f.vcodec && f.acodec && f.acodec !== 'none' && !f.width)
          ? 'audio'
          : 'video',
    })),
  };
}

// A playlist or set, listed without downloading anything: each entry's own link, in order.
export async function ytdlpEntries(url, max) {
  const args = ['--ignore-config', '--flat-playlist', '-J', '--playlist-items', `1:${max}`]
    .concat(['--no-warnings', ...getCookieArgs(url), ...getYouTubeArgs(url), ...getSiteArgs(url)])
    .concat(['--', url]);
  const { stdout } = await execFileAsync('yt-dlp', args, {
    timeout: 60_000,
    maxBuffer: 64 * 1024 * 1024,
    signal: jobSignal(),
  }).catch(error => {
    const output = String(error.stderr ?? '');
    const line = output.split('\n').find(text => text.startsWith('ERROR'));
    throw withCause(classifyYtdlpFailure(output, url), line ?? `yt-dlp listing: ${error.message}`);
  });
  const list = JSON.parse(stdout);
  return {
    title: list.title ?? null,
    total: list.playlist_count ?? null,
    entries: (list.entries ?? [])
      .filter(entry => entry.url)
      .map(entry => ({
        url: entry.url,
        title: entry.title ?? null,
        artist: entry.channel ?? entry.uploader ?? null,
        duration: entry.duration ?? null,
      })),
  };
}

const FIT_HEIGHTS = [1080, 720, 480];
// -f filters judge each part alone; only the printed filesize_approx is the merged total.
const KNOWN_SIZE_FORMAT = 'bv*[filesize_approx>0]+ba[filesize_approx>0]/b[filesize_approx>0]';

// The best format id whose known total size fits, stepping the resolution down.
async function fittingFormat(url, maxSize) {
  for (const height of FIT_HEIGHTS) {
    const args = [
      '--ignore-config',
      ...ONE_ITEM,
      '--no-warnings',
      ...getCookieArgs(url),
      ...getYouTubeArgs(url),
      ...getSiteArgs(url),
      '-S',
      `res:${height},ext:mp4:m4a`,
      '-f',
      KNOWN_SIZE_FORMAT,
      '--print',
      '%(format_id)s %(filesize_approx)s',
      '--',
      url,
    ];
    const { stdout } = await execFileAsync('yt-dlp', args, {
      timeout: 60000,
      signal: jobSignal(),
    }).catch(error => {
      logger.warn(`Could not list sizes for ${url}: ${error.message}`);
      return { stdout: '' };
    });
    const [format, size] = stdout.trim().split(' ');
    if (format && Number(size) > 0 && Number(size) < maxSize * 0.95) return { format, height };
  }
  return null;
}

// Past the segment fallback, "output file too small" is a user-facing failure, not a control signal.
function emptyDownloadError(error) {
  if (error?.message?.includes('output file too small')) {
    throw withCause(
      new NetworkError('could not download this content, the link may not point to any media.'),
      error.cause ?? error
    );
  }
  throw error;
}

export async function downloadWithYtdlp(
  rawUrl,
  { maxSize, quality = null, startTime = null, duration = null } = {}
) {
  maxSize ??= await maxDownloadBytes();
  const url = canonicalYtdlpUrl(rawUrl);
  logger.debug(`Downloading via yt-dlp: ${url} (startTime: ${startTime}, duration: ${duration})`);

  const effectiveQuality = quality || DEFAULT_YTDLP_FORMAT;

  const workDir = await tempDir();
  const useSegmentDownload = startTime !== null || duration !== null;

  try {
    let outputPath;
    let usedFallback = false;
    let note = null;

    // An over-limit full download is fetched again in the best format whose size fits.
    const fullDownload = async () => {
      let overLimit;
      try {
        const fullPath = await executeYtdlpWithRetry(url, workDir, {
          quality: effectiveQuality,
          maxSize,
        });
        const size = fsSync.statSync(fullPath).size;
        if (size <= maxSize) return fullPath;
        overLimit = tooLarge(maxSize, `yt-dlp: file is ${size} bytes`);
      } catch (error) {
        if (error.code !== 'TOO_LARGE') throw error;
        overLimit = error;
      }
      const fit = await fittingFormat(url, maxSize);
      if (!fit) throw overLimit;
      logger.warn(`Over the size limit, retrying as format ${fit.format} (${fit.height}p): ${url}`);
      fsSync.rmSync(workDir, { recursive: true, force: true });
      fsSync.mkdirSync(workDir, { recursive: true });
      if (fit.height < FIT_HEIGHTS[0]) {
        note = `sent at ${fit.height}p to fit the ${Math.floor(maxSize / 1048576)}MB limit.`;
      }
      return executeYtdlp(url, workDir, { quality: fit.format, maxSize });
    };

    const downloadThenTrim = async () => {
      usedFallback = true;
      const fullPath = await fullDownload().catch(emptyDownloadError);
      const trimmedPath = path.join(workDir, 'trimmed_output.mp4');
      await trimVideo(fullPath, trimmedPath, { startTime, duration });
      logger.debug(`Fallback trim completed: ${trimmedPath}`);
      return trimmedPath;
    };

    // --download-sections hands the fetch to ffmpeg, whose http proxy support crashes on these.
    if (useSegmentDownload && getSiteArgs(url).includes('--proxy')) {
      outputPath = await downloadThenTrim();
    } else if (useSegmentDownload) {
      try {
        outputPath = await executeYtdlpWithRetry(url, workDir, {
          quality: effectiveQuality,
          startTime,
          duration,
          maxSize,
        });
      } catch (segmentError) {
        if (
          !segmentError.message?.includes('output file too small') &&
          !['REGION_COPY_MISSING', 'GEO_BLOCKED', 'TIMED_OUT'].includes(segmentError.code)
        ) {
          throw segmentError;
        }
        logger.warn(
          `Segment download failed, falling back to full download + FFmpeg trim: ${segmentError.message}`
        );
        outputPath = await downloadThenTrim();
      }
    } else {
      outputPath = await fullDownload().catch(emptyDownloadError);
    }

    const filename = path.basename(outputPath);
    const contentType = typeForExtension(path.extname(outputPath)) ?? 'video/mp4';
    // yt-dlp lists a TikTok photo post as its sound alone; gallery-dl gets the photos.
    if (hostIn(url, siteHosts('tiktok')) && contentType.startsWith('audio/')) {
      throw withCause(
        new NetworkError('could not download this tiktok post.'),
        'yt-dlp: tiktok photo post, only the sound track'
      );
    }
    const file = await fromPath(outputPath, { contentType, filename });
    if (file.size > maxSize) throw tooLarge(maxSize, `yt-dlp: file is ${file.size} bytes`);
    logger.debug(
      `Successfully downloaded media via yt-dlp${usedFallback ? ' (via fallback)' : ''}, size: ${file.size} bytes, content-type: ${contentType}`
    );
    return { ...file, trimmed: useSegmentDownload, note };
  } catch (error) {
    logger.error(`yt-dlp download failed: ${describeCause(error.cause ?? error)}`);
    throw error;
  }
}
