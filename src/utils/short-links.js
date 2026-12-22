import axios from 'axios';
import { createLogger } from './logger.js';
import { hostOf } from './url-host.js';
import { ssrfGuardedRequest } from './ssrf-guard.js';
import { validateUrl } from './validation.js';
import { routeFor } from '../core/sources.js';

const logger = createLogger('short-links');

const SHORT_LINK_HOSTS = new Set([
  'share.google',
  't.co',
  'vm.tiktok.com',
  'vt.tiktok.com',
  'b23.tv',
  'spotify.link',
  'spotify.app.link',
  'on.soundcloud.com',
  'nico.ms',
]);

const pathOf = url => new URL(url).pathname;
const isGoogle = host => /^google\.[a-z.]+$/.test(host);
// facebook, instagram and threads /share/ links and google.com/goto only reveal their target by redirecting to it.
export const isShortLink = (url, host = hostOf(url)) =>
  SHORT_LINK_HOSTS.has(host) ||
  (['tiktok.com', 'lite.tiktok.com', 'snapchat.com'].includes(host) &&
    pathOf(url).startsWith('/t/')) ||
  (['facebook.com', 'm.facebook.com', 'instagram.com', 'threads.com', 'threads.net'].includes(
    host
  ) &&
    pathOf(url).startsWith('/share/')) ||
  (isGoogle(host) && pathOf(url) === '/goto');

const valid = target => (target && validateUrl(target).valid ? target : null);

// Google result links carry their target in the query: a page in imgrefurl, q or url, an image in imgurl.
function wrappedTarget(url, host = hostOf(url)) {
  const { pathname, searchParams } = new URL(url);
  // fxtwitter's redirector names the video file the same way.
  if (host === 'api.fxtwitter.com' && pathname === '/2/go') return valid(searchParams.get('url'));
  if (!isGoogle(host)) return null;
  if (pathname === '/imgres') {
    // A video result's imgurl is its thumbnail, so a page a listed source can read wins.
    const page = valid(searchParams.get('imgrefurl'));
    const route = page && routeFor(page);
    return route && route.id !== 'unlisted' ? page : valid(searchParams.get('imgurl'));
  }
  return pathname === '/url' ? valid(searchParams.get('q') ?? searchParams.get('url')) : null;
}

export async function resolveShortLink(url) {
  const host = hostOf(url);
  if (!host) return url;
  const target = wrappedTarget(url, host);
  if (target) return target;
  if (!isShortLink(url, host)) return url;

  // Instagram share links have answered without a redirect and worked minutes later, so ask twice.
  for (const pause of [0, 1500]) {
    await Bun.sleep(pause);
    try {
      const response = await axios.get(url, {
        ...ssrfGuardedRequest(),
        timeout: 10000,
        maxRedirects: 5,
        responseType: 'stream',
        validateStatus: () => true,
      });
      response.data.destroy();
      const target = response.request?.res?.responseUrl ?? url;
      // A share.google link can land on an image result, itself a wrapper.
      if (!isShortLink(target)) return wrappedTarget(target) ?? target;
      logger.warn(`Short link on ${host} did not redirect: HTTP ${response.status}`);
    } catch (error) {
      logger.warn(`Could not resolve short link on ${host}: ${error.message}`);
    }
  }
  return url;
}
