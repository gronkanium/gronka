import axios from 'axios';
import path from 'path';
import { createLogger } from './logger.js';
import { validateUrl } from './validation.js';
import { ValidationError, NetworkError, withCause, describeCause, timedOut } from './errors.js';
import { isDiscordCdnUrl, getRefreshedAttachmentURL, getRequestHeaders } from './discord-cdn.js';
import { sanitizeFilename } from './validation.js';
import {
  fetchToFile,
  withExtension,
  extensionForType,
  dispositionName,
  tempPath,
  fromPath,
} from './media-file.js';
import { maxDownloadBytes, tooLarge } from './size-limit.js';
import { trimVideo } from './video-processor/trim-video.js';
import {
  BLOCKED_DESTINATION_MESSAGE,
  isSsrfBlockedError,
  ssrfGuardedRequest,
  MAX_PAGE_BYTES,
} from './ssrf-guard.js';
import { OUTPUT_FORMATS } from './output-formats.js';
import { DRIVE_HOSTS } from './google-drive.js';
import { hostOf, isBilibiliCdnHost, BILIBILI_REFERER, hostUnder } from './url-host.js';

const logger = createLogger('file-downloader');

// Extension only picks the route; isMediaResponse re-checks what actually came back.
const DIRECT_MEDIA_EXTENSIONS = new Set([
  'mp4',
  'webm',
  'mov',
  'm4v',
  'avi',
  'mkv',
  'mpeg',
  'mpg',
  'gif',
  'jpg',
  'jpeg',
  'png',
  // Tumblr's CDN names some PNGs .pnj.
  'pnj',
  'webp',
  'bmp',
  ...Object.keys(OUTPUT_FORMATS).filter(ext => OUTPUT_FORMATS[ext].kind === 'audio'),
]);

export function isDirectMediaUrl(url) {
  try {
    const { pathname, searchParams } = new URL(url);
    const ext = path.extname(pathname).slice(1).toLowerCase();
    // pbs.twimg.com/media/ID?format=jpg names its type in the query.
    return DIRECT_MEDIA_EXTENSIONS.has(ext || searchParams.get('format')?.toLowerCase());
  } catch {
    return false;
  }
}

export function isMediaResponse(contentType, head) {
  const type = (contentType || '').toLowerCase();
  if (type.startsWith('video/') || type.startsWith('image/') || type.startsWith('audio/')) {
    return true;
  }
  if (type.split(';')[0] === 'application/ogg') {
    return head?.subarray(0, 4).toString('latin1') === 'OggS';
  }
  // An explicit non-media type is a real answer; only sniff when it's absent or generic.
  if (type && !type.startsWith('application/octet-stream') && !type.startsWith('binary/')) {
    return false;
  }
  if (!head || head.length < 12) {
    return false;
  }
  const latin = head.subarray(0, 12).toString('latin1');
  return (
    latin.startsWith('GIF87a') ||
    latin.startsWith('GIF89a') ||
    latin.startsWith('OggS') ||
    latin.startsWith('fLaC') ||
    latin.startsWith('ID3') ||
    (head[0] === 0xff &&
      (head[1] & 0xe0) === 0xe0 &&
      (head[1] & 0x06) !== 0 &&
      (head[1] & 0x18) !== 0x08 &&
      (head[2] & 0xf0) !== 0xf0) ||
    head.subarray(4, 8).toString('latin1') === 'ftyp' ||
    latin.startsWith('\x89PNG\r\n\x1a\n') ||
    (head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff) ||
    (latin.startsWith('RIFF') && head.subarray(8, 12).toString('latin1') === 'WEBP') ||
    (latin.startsWith('RIFF') && head.subarray(8, 12).toString('latin1') === 'WAVE') ||
    latin.startsWith('\x1aE\xdf\xa3')
  );
}

// Reuses /convert's guarded fetch rather than adding a second one.
export async function downloadDirectMedia(url, client = null, options = {}) {
  const fileData = await downloadFileFromUrl(url, client, options);
  if (!isMediaResponse(fileData.contentType, fileData.head)) {
    logger.warn(
      `Direct media URL returned non-media content: ${url} (content-type: ${fileData.contentType || 'none'})`
    );
    const host = hostOf(url);
    // Drive answers a file it does not share publicly with its sign-in page.
    const drivePrivate = DRIVE_HOSTS.includes(host) && /html/i.test(fileData.contentType);
    throw withCause(
      new ValidationError(
        drivePrivate
          ? 'that google drive file is not shared publicly. set it to anyone with the link, then try again.'
          : 'that link does not point to a video, image or audio file.',
        'NOT_MEDIA'
      ),
      `${host} answered ${fileData.contentType || 'no content type'}`
    );
  }
  return fileData;
}

// A file over the limit whole can still give a clip: ffmpeg reads only that part of the link.
export async function clipDirectVideo(url, { startTime = null, duration = null }) {
  const output = await tempPath('.mp4');
  try {
    await trimVideo(url, output, { startTime, duration, remote: true });
  } catch (error) {
    throw withCause(new NetworkError('could not cut that part out of this file.'), error);
  }
  const name = sanitizeFilename(path.parse(new URL(url).pathname).name);
  const file = await fromPath(output, { contentType: 'video/mp4', filename: `${name}.mp4` });
  const maxSize = await maxDownloadBytes();
  if (file.size > maxSize) throw tooLarge(maxSize, `clip is ${file.size} bytes`);
  return { ...file, trimmed: true };
}

export function getDirectMediaHeaders(url) {
  const host = hostOf(url);
  if (hostUnder(host, 'rule34.xxx')) {
    return { Referer: 'https://rule34.xxx/' };
  }
  // It answers 403 to any other site as referer, discord's default included.
  if (host === 'video.twimg.com') {
    return { Referer: 'https://x.com/' };
  }
  return isBilibiliCdnHost(host) ? { Referer: BILIBILI_REFERER } : {};
}

const isTransient = error =>
  ['ECONNABORTED', 'ECONNRESET', 'ETIMEDOUT'].includes(error?.code) ||
  [502, 503, 504].includes(error?.response?.status);

async function guardedFetch(url, userAgent = null) {
  const headers = { ...getRequestHeaders(), ...getDirectMediaHeaders(url) };
  if (userAgent) headers['User-Agent'] = userAgent;
  const fetchOnce = () =>
    fetchToFile(url, {
      ...ssrfGuardedRequest(),
      timeout: 60000,
      maxRedirects: 5,
      validateStatus: status => status >= 200 && status < 400,
      headers,
    });
  try {
    return await fetchOnce();
  } catch (error) {
    if (!isTransient(error)) throw error;
    logger.warn(`Retrying ${hostOf(url)} once after ${describeCause(error)}`);
    return fetchOnce();
  }
}

function filenameFor(file, url) {
  const named = dispositionName(file.headers);
  if (named) return sanitizeFilename(named);
  try {
    const name = path.basename(new URL(url).pathname);
    const ext = path.extname(name) ? '' : extensionForType(file.headers['content-type']);
    if (name && name !== '/') return sanitizeFilename(name + ext);
  } catch {
    // keep the default
  }
  return 'file';
}

async function fetchAnyFile(url, userAgent) {
  const file = await guardedFetch(url, userAgent);
  const contentType = file.headers['content-type'] || '';
  return withExtension({ ...file, contentType, filename: filenameFor(file, url) });
}

export async function downloadFileFromUrl(url, client = null, options = {}) {
  const urlValidation = validateUrl(url);
  if (!urlValidation.valid) {
    throw new ValidationError(urlValidation.error);
  }

  let actualUrl = url;
  if (client && isDiscordCdnUrl(url)) {
    try {
      actualUrl = await getRefreshedAttachmentURL(client, url);
      if (actualUrl !== url) {
        logger.debug(`Using refreshed URL for Discord CDN attachment`);
      }
    } catch (error) {
      logger.warn(`Failed to refresh Discord URL, using original: ${error.message}`);
    }
  }

  try {
    return await fetchAnyFile(actualUrl, options.userAgent);
  } catch (error) {
    if (error instanceof ValidationError) throw error;
    if (isSsrfBlockedError(error)) {
      throw withCause(new ValidationError(BLOCKED_DESTINATION_MESSAGE), error);
    }
    const status = error.response?.status;
    // Not contentGone: a site extractor's dead CDN copy must not stop the next engine.
    if (status === 404 || status === 410) {
      throw withCause(
        new NetworkError('that file is no longer at that link.', 'FILE_NOT_FOUND'),
        error
      );
    }
    if (status === 401 || status === 403) {
      throw withCause(
        new NetworkError('that file link has expired or is private.', 'FILE_FORBIDDEN'),
        error
      );
    }
    if (error.response?.status === 500 && isDiscordCdnUrl(url) && client && actualUrl === url) {
      try {
        logger.debug(`Got 500 error, attempting to refresh Discord URL`);
        const refreshedUrl = await getRefreshedAttachmentURL(client, url);
        if (refreshedUrl !== url) {
          logger.debug(`Retrying download with refreshed URL`);
          return await fetchAnyFile(refreshedUrl);
        }
      } catch (refreshError) {
        if (refreshError instanceof ValidationError) throw refreshError;
        logger.warn(`Failed to refresh and retry Discord URL: ${describeCause(refreshError)}`);
      }
      throw withCause(
        new NetworkError(
          'discord cdn returned an error. the url may be expired or invalid. please try using a fresh url from discord.'
        ),
        error
      );
    }
    if (['ECONNABORTED', 'ETIMEDOUT'].includes(error.code)) throw timedOut(error);
    logger.warn(`File download from URL failed: ${describeCause(error)}`);
    throw withCause(new NetworkError('failed to download the file from the provided url.'), error);
  }
}

export const TENOR_VIEW_URL =
  /^https?:\/\/(www\.)?tenor\.com\/(?:[a-z]{2}(?:-[a-z]{2})?\/)?view\/.+-gif-(\d+)/i;

export async function parseTenorUrl(url) {
  try {
    const match = url.match(TENOR_VIEW_URL);

    if (!match) {
      throw new ValidationError('invalid Tenor URL format');
    }

    const gifId = match[2];
    logger.debug(`Parsing Tenor URL, extracted GIF ID: ${gifId}`);

    // Try to fetch the page and parse meta tags
    try {
      const headers = getRequestHeaders();
      // Remove Discord referer for Tenor URLs
      delete headers.Referer;
      const response = await axios.get(url, {
        ...ssrfGuardedRequest(),
        timeout: 30000,
        maxContentLength: MAX_PAGE_BYTES,
        maxRedirects: 5,
        headers,
      });

      const html = response.data;

      // Match script tag with id="store-cache" (attributes can be in any order)
      const storeCacheMatch = html.match(
        /<script[^>]*id=["']store-cache["'][^>]*>(.*?)<\/script>/is
      );
      if (storeCacheMatch && storeCacheMatch[1]) {
        try {
          const storeData = JSON.parse(storeCacheMatch[1]);
          // Navigate to gifs.byId[gifId].results[0].media_formats.gif.url
          if (
            storeData.gifs &&
            storeData.gifs.byId &&
            storeData.gifs.byId[gifId] &&
            storeData.gifs.byId[gifId].results &&
            storeData.gifs.byId[gifId].results[0] &&
            storeData.gifs.byId[gifId].results[0].media_formats &&
            storeData.gifs.byId[gifId].results[0].media_formats.gif &&
            storeData.gifs.byId[gifId].results[0].media_formats.gif.url
          ) {
            const gifUrl = storeData.gifs.byId[gifId].results[0].media_formats.gif.url;
            logger.debug(`Found GIF URL from store-cache JSON: ${gifUrl}`);
            return gifUrl;
          }
        } catch (error) {
          logger.warn(`Failed to parse store-cache JSON: ${error.message}`);
        }
      }

      const ogImageMatch = html.match(
        /<meta\s+property=["']og:image["']\s+content=["']([^"']+)["']/i
      );
      if (ogImageMatch && ogImageMatch[1]) {
        const gifUrl = ogImageMatch[1];
        logger.debug(`Found GIF URL from og:image meta tag: ${gifUrl}`);
        return gifUrl;
      }

      const metaImageMatch = html.match(/<meta\s+name=["']image["']\s+content=["']([^"']+)["']/i);
      if (metaImageMatch && metaImageMatch[1]) {
        const gifUrl = metaImageMatch[1];
        logger.debug(`Found GIF URL from image meta tag: ${gifUrl}`);
        return gifUrl;
      }

      const jsonLdMatch = html.match(
        /<script[^>]*type=["']application\/ld\+json["'][^>]*>(.*?)<\/script>/is
      );
      if (jsonLdMatch) {
        try {
          const jsonLd = JSON.parse(jsonLdMatch[1]);
          if (jsonLd.image && typeof jsonLd.image === 'string') {
            logger.debug(`Found GIF URL from JSON-LD: ${jsonLd.image}`);
            return jsonLd.image;
          }
          if (jsonLd.image && jsonLd.image.url) {
            logger.debug(`Found GIF URL from JSON-LD image object: ${jsonLd.image.url}`);
            return jsonLd.image.url;
          }
        } catch {
          // Ignore JSON parsing errors
        }
      }
    } catch (error) {
      logger.warn(
        `Failed to parse Tenor page HTML: ${error.message}, falling back to direct URL pattern`
      );
    }

    const directUrl = `https://c.tenor.com/${gifId}/tenor.gif`;
    logger.debug(`Using fallback direct URL pattern: ${directUrl}`);
    return directUrl;
  } catch (error) {
    if (error instanceof ValidationError) {
      throw error;
    }
    logger.warn(`Tenor URL parse failed: ${error.message}`);
    throw withCause(new NetworkError('failed to parse the tenor url.'), error);
  }
}
