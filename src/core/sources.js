import { botConfig } from '../utils/config.js';
import { isSocialMediaUrl, downloadFromSocialMedia } from '../utils/cobalt.js';
import { getYtdlpSite, downloadWithYtdlp } from '../utils/ytdlp.js';
import {
  getGalleryDlSite,
  downloadWithGalleryDl,
  isFacebookPhotoUrl,
  isFacebookPostUrl,
} from '../utils/gallery-dl.js';
import { isDeviationUrl, downloadFromDeviantArt } from '../utils/deviantart.js';
import { isHentaiGifzUrl, downloadFromHentaiGifz, HENTAIGIFZ_HOSTS } from '../utils/hentaigifz.js';
import { isBooruUrl, downloadFromBooru, booruCdnUserAgent, BOORU_SITES } from '../utils/booru.js';
import { isRule34Url, downloadFromRule34, RULE34_HOSTS } from '../utils/rule34.js';
import { isPinterestUrl, isPinterestHost, downloadFromPinterest } from '../utils/pinterest.js';
import { isKlipyUrl, downloadFromKlipy, KLIPY_HOSTS } from '../utils/klipy.js';
import { isSnapchatMediaUrl, downloadFromSnapchat } from '../utils/snapchat.js';
import { isJumpshareUrl, resolveJumpshareUrl, JUMPSHARE_HOSTS } from '../utils/jumpshare.js';
import { isMedalUrl, downloadFromMedal } from '../utils/medal.js';
import { isBilibiliUrl, downloadFromBilibili } from '../utils/bilibili.js';
import { isThreadsUrl, downloadFromThreads, THREADS_HOSTS } from '../utils/threads.js';
import { downloadFromX } from '../utils/x-media.js';
import { isMegaUrl, downloadFromMega, MEGA_HOSTS } from '../utils/mega.js';
import { isGoogleDriveUrl, googleDriveDownloadUrl, DRIVE_HOSTS } from '../utils/google-drive.js';
import { isTumblrUrl, downloadFromTumblr } from '../utils/tumblr.js';
import { isSpotifyUrl, downloadFromSpotify, SPOTIFY_HOSTS } from '../utils/spotify.js';
import {
  isAppleMusicUrl,
  downloadFromAppleMusic,
  APPLE_MUSIC_HOSTS,
} from '../utils/apple-music.js';
import {
  isInstagramStoryUrl,
  isInstagramPostUrl,
  hasInstagramSession,
  downloadFromInstagram,
} from '../utils/instagram.js';
import {
  isDirectMediaUrl,
  downloadDirectMedia,
  clipDirectVideo,
  parseTenorUrl,
  TENOR_VIEW_URL,
} from '../utils/file-downloader.js';
import { isTiktokContentUrl } from '../content/tiktok.js';
import { isTwitterContentUrl } from '../content/twitter.js';
import { hostOf, hostUnder } from '../utils/url-host.js';
import { readSetting } from '../utils/settings.js';
import { SITES, siteHosts } from './sites.js';
import { isDiscordMessageLink } from '../utils/discord-cdn.js';

const {
  cobaltEnabled: COBALT_ENABLED,
  cobaltApiUrl: COBALT_API_URL,
  ytdlpEnabled: YTDLP_ENABLED,
  ytdlpQuality: YTDLP_QUALITY,
  galleryDlEnabled: GALLERY_DL_ENABLED,
} = botConfig;

// yt-dlp only does video, so a still image on a yt-dlp host (i.imgur.com/x.jpg) goes direct.
const isStillImage = url => {
  try {
    return /\.(jpe?g|png|pnj|webp|bmp)$/i.test(new URL(url).pathname);
  } catch {
    return false;
  }
};

const onSite =
  (...ids) =>
  url =>
    hostUnder(hostOf(url), siteHosts(...ids));

const switches = (category, ...entries) =>
  entries.map(([id, label, hosts]) => ({ id, label, category, hosts }));

// What can fetch a link. `streams` lets web hand out a stream link instead of the file.
export const ENGINES = {
  cobalt: {
    name: 'cobalt',
    enabled: () => COBALT_ENABLED,
    disabledMessage: () => 'downloads from this site are turned off.',
    extract: (url, ctx) => downloadFromSocialMedia(COBALT_API_URL, url, ctx.cobaltResponse),
    streams: true,
  },
  ytdlp: {
    name: 'yt-dlp',
    enabled: () => YTDLP_ENABLED,
    disabledMessage: url =>
      `${(getYtdlpSite(url) ?? 'this site').toLowerCase()} downloads are disabled.`,
    extract: async (url, ctx) =>
      downloadWithYtdlp(url, {
        quality: YTDLP_QUALITY,
        startTime: ctx.startTime,
        duration: ctx.duration,
      }),
    streams: true,
  },
  'gallery-dl': {
    name: 'gallery-dl',
    enabled: () => GALLERY_DL_ENABLED,
    disabledMessage: url =>
      `${(getGalleryDlSite(url) ?? 'gallery').toLowerCase()} downloads are disabled.`,
    extract: (url, ctx) => downloadWithGalleryDl(url, ctx.galleryOptions),
  },
  instagram: { name: 'Instagram session', extract: url => downloadFromInstagram(url) },
  medal: {
    name: 'Medal',
    extract: url => downloadFromMedal(url),
  },
  bilibili: {
    name: 'Bilibili',
    extract: url => downloadFromBilibili(url),
  },
  deviantart: {
    name: 'DeviantArt',
    extract: url => downloadFromDeviantArt(url),
  },
  hentaigifz: { name: 'hentaigifz', extract: url => downloadFromHentaiGifz(url) },
  booru: { name: 'booru', extract: url => downloadFromBooru(url) },
  rule34: { name: 'Rule34', extract: url => downloadFromRule34(url) },
  pinterest: { name: 'Pinterest', extract: url => downloadFromPinterest(url) },
  klipy: { name: 'Klipy', extract: url => downloadFromKlipy(url) },
  snapchat: { name: 'Snapchat', extract: url => downloadFromSnapchat(url) },
  jumpshare: {
    name: 'Jumpshare',
    extract: async (url, ctx) => downloadDirectMedia(await resolveJumpshareUrl(url), ctx.client),
  },
  tenor: {
    name: 'Tenor',
    extract: async (url, ctx) => downloadDirectMedia(await parseTenorUrl(url), ctx.client),
  },
  threads: { name: 'Threads', extract: url => downloadFromThreads(url) },
  x: { name: 'X', extract: url => downloadFromX(url) },
  mega: { name: 'Mega', extract: url => downloadFromMega(url) },
  'google-drive': {
    name: 'Google Drive',
    extract: (url, ctx) => downloadDirectMedia(googleDriveDownloadUrl(url), ctx.client),
  },
  tumblr: { name: 'Tumblr', extract: url => downloadFromTumblr(url) },
  spotify: { name: 'Spotify', extract: url => downloadFromSpotify(url) },
  applemusic: { name: 'Apple Music', extract: url => downloadFromAppleMusic(url) },
  direct: {
    name: 'direct file',
    extract: (url, ctx) =>
      downloadDirectMedia(url, ctx.client, { userAgent: booruCdnUserAgent(url) }).catch(error => {
        const trimming = (ctx.startTime ?? null) !== null || (ctx.duration ?? null) !== null;
        if (error.code !== 'TOO_LARGE' || !trimming) throw error;
        return clipDirectVideo(url, ctx);
      }),
    streams: true,
  },
};

export const isEnabled = engine => engine.enabled?.() ?? true;

const step = (engine, extra = {}) => ({ engine, ...extra });

// The first route whose `owns` takes a link owns it; the owner can reorder or switch off its chain.
export const ROUTES = [
  {
    id: 'medal',
    name: 'Medal',
    owns: isMedalUrl,
    chain: [step('medal'), step('ytdlp')],
    switchIds: ['medal'],
  },
  {
    id: 'snapchat-spotlight',
    name: 'Snapchat',
    owns: isSnapchatMediaUrl,
    chain: [step('snapchat'), step('cobalt')],
    switchIds: ['snapchat'],
  },
  {
    id: 'bilibili',
    name: 'Bilibili',
    owns: isBilibiliUrl,
    chain: [step('bilibili'), step('ytdlp')],
    switchIds: ['bilibili'],
  },
  {
    id: 'facebook-photo',
    name: 'Facebook photos',
    owns: isFacebookPhotoUrl,
    chain: [step('gallery-dl')],
  },
  { id: 'deviantart', name: 'DeviantArt', owns: isDeviationUrl, chain: [step('deviantart')] },
  {
    id: 'gallery-dl',
    name: 'Galleries',
    owns: url => getGalleryDlSite(url) !== null,
    chain: [step('gallery-dl')],
  },
  {
    id: 'hentaigifz',
    name: 'hentaigifz',
    owns: isHentaiGifzUrl,
    chain: [step('hentaigifz')],
    services: switches('adult', ['hentaigifz', 'hentaigifz', HENTAIGIFZ_HOSTS]),
  },
  {
    id: 'rule34',
    name: 'Rule34',
    owns: isRule34Url,
    chain: [step('rule34')],
    services: switches('adult', ['rule34', 'Rule34', RULE34_HOSTS]),
  },
  {
    id: 'booru',
    name: 'Boorus',
    owns: isBooruUrl,
    chain: [step('booru')],
    services: switches('booru', ...BOORU_SITES.map(site => [site.id, site.label, site.hosts])),
  },
  {
    id: 'pinterest',
    name: 'Pinterest',
    owns: isPinterestUrl,
    chain: [step('pinterest')],
    services: switches('social', ['pinterest', 'Pinterest', isPinterestHost]),
  },
  {
    id: 'klipy',
    name: 'Klipy',
    owns: isKlipyUrl,
    chain: [step('klipy')],
    services: switches('social', ['klipy', 'Klipy', KLIPY_HOSTS]),
  },
  {
    id: 'jumpshare',
    name: 'Jumpshare',
    owns: isJumpshareUrl,
    chain: [step('jumpshare')],
    services: switches('video', ['jumpshare', 'Jumpshare', JUMPSHARE_HOSTS]),
  },
  {
    id: 'threads',
    name: 'Threads',
    owns: isThreadsUrl,
    chain: [step('threads')],
    services: switches('social', ['threads', 'Threads', THREADS_HOSTS]),
  },
  {
    id: 'spotify',
    name: 'Spotify',
    owns: isSpotifyUrl,
    chain: [step('spotify')],
    services: switches('social', ['spotify', 'Spotify', SPOTIFY_HOSTS]),
  },
  {
    id: 'applemusic',
    name: 'Apple Music',
    owns: isAppleMusicUrl,
    chain: [step('applemusic')],
    services: switches('social', ['applemusic', 'Apple Music', APPLE_MUSIC_HOSTS]),
  },
  {
    id: 'instagram-story',
    name: 'Instagram stories',
    owns: url => isInstagramStoryUrl(url) && hasInstagramSession(),
    chain: [step('instagram')],
  },
  {
    id: 'mega',
    name: 'Mega',
    owns: isMegaUrl,
    chain: [step('mega')],
    services: switches('video', ['mega', 'Mega', MEGA_HOSTS]),
  },
  {
    id: 'google-drive',
    name: 'Google Drive',
    owns: isGoogleDriveUrl,
    chain: [step('google-drive')],
    services: switches('video', ['google-drive', 'Google Drive', DRIVE_HOSTS]),
  },
  // cobalt reads only video posts, and yt-dlp hits the browser check on <blog>.tumblr.com.
  {
    id: 'tumblr',
    name: 'Tumblr',
    owns: isTumblrUrl,
    chain: [step('tumblr'), step('cobalt')],
  },
  // Cobalt tries Instagram's logged-out routes first; the session extractor is the backstop.
  {
    id: 'instagram',
    name: 'Instagram',
    owns: onSite('instagram'),
    chain: [
      step('cobalt'),
      step('instagram', {
        when: url => isInstagramPostUrl(url) && hasInstagramSession(),
        note: 'posts',
      }),
      step('ytdlp'),
    ],
  },
  {
    id: 'tiktok',
    name: 'TikTok',
    owns: onSite('tiktok'),
    chain: [
      step('cobalt'),
      step('ytdlp'),
      step('gallery-dl', { when: isTiktokContentUrl, note: 'posts' }),
    ],
  },
  {
    id: 'x',
    name: 'X / Twitter',
    owns: onSite('twitter'),
    chain: [step('cobalt'), step('x', { when: isTwitterContentUrl, note: 'posts' }), step('ytdlp')],
  },
  {
    id: 'youtube',
    name: 'YouTube',
    owns: onSite('youtube'),
    chain: [step('ytdlp'), step('cobalt', { on: false })],
  },
  {
    id: 'tenor',
    name: 'Tenor',
    owns: url => TENOR_VIEW_URL.test(url),
    chain: [step('tenor')],
    services: switches('social', ['tenor', 'Tenor', ['tenor.com']]),
  },
  // yt-dlp reads only the videos in an Imgur post; gallery-dl takes photo posts and albums.
  {
    id: 'imgur',
    name: 'Imgur',
    owns: url => onSite('imgur')(url) && !isStillImage(url),
    chain: [step('ytdlp'), step('gallery-dl', { note: 'photo posts' })],
  },
  {
    id: 'ytdlp',
    name: 'yt-dlp sites',
    owns: url => getYtdlpSite(url) !== null && !isStillImage(url),
    // A file host under a yt-dlp site (dn1.ca.archive.org/x.mp4) has no extractor of its own.
    chain: [step('ytdlp'), step('direct', { when: isDirectMediaUrl, note: 'file links' })],
  },
  {
    id: 'direct',
    name: 'Direct file links',
    owns: isDirectMediaUrl,
    chain: [step('direct')],
    // giphy pages canonicalize to their i.giphy.com file.
    services: switches('social', ['giphy', 'Giphy', ['giphy.com']]),
  },
  // A photo post has no video for yt-dlp; gallery-dl reads its photos.
  {
    id: 'facebook',
    name: 'Facebook',
    owns: onSite('facebook'),
    chain: [
      step('cobalt'),
      step('ytdlp'),
      step('gallery-dl', { when: isFacebookPostUrl, note: 'photo posts' }),
    ],
  },
  {
    id: 'social',
    name: 'Other social sites',
    owns: isSocialMediaUrl,
    chain: [step('cobalt'), step('ytdlp')],
  },
];

// yt-dlp has extractors for these, but they fail here (Vimeo 401s, 9GAG 403s, gelbooru wants a key) or pick one file of hundreds (guro.cx threads).
const REFUSED_HOSTS = ['vimeo.com', '9gag.com', 'gelbooru.com', 'guro.cx'];
const LISTED_HOSTS = [
  ...SITES.flatMap(site => site.hosts),
  ...ROUTES.flatMap(route => route.services ?? []).flatMap(service => service.hosts),
  ...REFUSED_HOSTS,
];

// Every other site: yt-dlp and gallery-dl site extractors (yt-dlp's generic stays off), then a plain file.
ROUTES.push({
  id: 'unlisted',
  name: 'Unlisted sites',
  owns: url => {
    const host = hostOf(url);
    return Boolean(host) && !hostUnder(host, LISTED_HOSTS) && !isDiscordMessageLink(url);
  },
  chain: [step('ytdlp'), step('gallery-dl'), step('direct')],
});

const routesById = new Map(ROUTES.map(route => [route.id, route]));
export const routeById = id => routesById.get(id) ?? null;

// The route that owns a URL, or null when no route takes it.
export const routeFor = url => ROUTES.find(route => route.owns(url)) ?? null;

// The owner's saved order applied; steps it doesn't know go last, steps the code dropped vanish.
export function arrangeChain(route, saved) {
  const order = Array.isArray(saved?.[route.id]) ? saved[route.id] : null;
  const steps = route.chain.map(s => ({ ...s, on: s.on ?? true }));
  if (!order) return steps;
  const byEngine = new Map(steps.map(s => [s.engine, s]));
  const seen = new Set();
  const arranged = order
    .filter(s => byEngine.has(s?.engine) && !seen.has(s.engine) && seen.add(s.engine))
    .map(s => ({ ...byEngine.get(s.engine), on: s.on !== false }));
  return [...arranged, ...steps.filter(s => !seen.has(s.engine))];
}

// The engines that will try a URL, in order: switched on, applying to this link, and enabled.
export async function chainFor(url, route = routeFor(url)) {
  if (!route) return { route: null, engines: [], disabled: null };
  const steps = arrangeChain(route, await readSetting('source_routes')).filter(
    s => s.on && (!s.when || s.when(url))
  );
  if (!steps.length) {
    const off = {
      id: route.id,
      disabledMessage: () => `downloads from ${route.name} are turned off.`,
    };
    return { route, engines: [], disabled: off };
  }
  const engines = steps.map(s => ({ id: s.engine, ...ENGINES[s.engine] }));
  const enabled = engines.filter(isEnabled);
  return { route, engines: enabled, disabled: enabled.length ? null : (engines[0] ?? null) };
}
