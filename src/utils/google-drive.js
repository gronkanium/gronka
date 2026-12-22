import fsp from 'node:fs/promises';
import { downloadDirectMedia, downloadFileFromUrl, isMediaResponse } from './file-downloader.js';
import { NetworkError, ValidationError, withCause } from './errors.js';
import { MAX_PAGE_BYTES } from './ssrf-guard.js';

export const DRIVE_HOSTS = ['drive.google.com', 'drive.usercontent.google.com'];

export function googleDriveFileId(url) {
  try {
    const { hostname, pathname, protocol, searchParams } = new URL(url);
    if (!['http:', 'https:'].includes(protocol) || !DRIVE_HOSTS.includes(hostname)) return null;
    const id =
      pathname.match(/^\/file(?:\/u\/\d+)?\/d\/([\w-]+)/)?.[1] ??
      (/^\/(?:open|uc|download)$/.test(pathname) ? searchParams.get('id') : null);
    return /^[\w-]{10,}$/.test(id ?? '') ? id : null;
  } catch {
    return null;
  }
}

export const isGoogleDriveUrl = url => googleDriveFileId(url) !== null;

// confirm=t skips the "can't scan this file for viruses" page Drive puts in front of large files.
export const googleDriveDownloadUrl = url =>
  `https://drive.usercontent.google.com/download?id=${googleDriveFileId(url)}&export=download&confirm=t`;

const attrsOf = tag =>
  Object.fromEntries(
    [...tag.matchAll(/\s([\w-]+)\s*=\s*"([^"]*)"/g)].map(([, k, v]) => [k.toLowerCase(), v])
  );

// The large-file warning page's own "Download anyway" form; its hidden fields (a uuid now) are required.
export function driveFormUrl(html) {
  const form = /<form\b[^>]*\bid="download-form"[^>]*>([\s\S]*?)<\/form>/i.exec(html);
  if (!form) return null;
  try {
    const url = new URL(attrsOf(form[0]).action);
    if (url.protocol !== 'https:' || url.hostname !== 'drive.usercontent.google.com') return null;
    for (const [tag] of form[1].matchAll(/<input\b[^>]*>/gi)) {
      const { type, name, value } = attrsOf(tag);
      if (type === 'hidden' && name) url.searchParams.set(name, value ?? '');
    }
    return url.toString();
  } catch {
    return null;
  }
}

export async function downloadGoogleDrive(url, client = null) {
  const answer = await downloadFileFromUrl(googleDriveDownloadUrl(url), client);
  if (isMediaResponse(answer.contentType, answer.head)) return answer;
  const page = answer.size > MAX_PAGE_BYTES ? '' : await fsp.readFile(answer.path, 'utf8');
  const next = driveFormUrl(page);
  if (next) return downloadDirectMedia(next, client);
  const title = /<title>([^<]*)<\/title>/i.exec(page)?.[1]?.trim() || 'a page with no title';
  const cause = `drive answered "${title}" instead of the file`;
  if (/too many users|quota exceeded/i.test(page)) {
    throw withCause(
      new NetworkError(
        'google drive is not letting anyone download that file right now because too many people have. try again later.',
        'RATE_LIMITED'
      ),
      cause
    );
  }
  throw withCause(
    new ValidationError(
      /sign.?in/i.test(title)
        ? 'that google drive file is not shared publicly. set it to anyone with the link, then try again.'
        : 'that link does not point to a video, image or audio file.',
      'NOT_MEDIA'
    ),
    cause
  );
}
