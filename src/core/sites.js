// These hosts hold each connection to ~300 KB/s; three at once triple it. Without aria2c yt-dlp uses its own.
const PARALLEL = ['--downloader', 'http:aria2c', '--downloader-args', 'aria2c:-q -x 3 -s 3 -k 1M'];

// `id` is the stored disabled_services key (renaming resets the switch); a tool key's `hosts` narrows its links.
export const SITES = [
  {
    id: 'twitter',
    name: 'Twitter / X',
    category: 'social',
    hosts: ['twitter.com', 'x.com'],
    cobalt: true,
  },
  { id: 'bluesky', name: 'Bluesky', category: 'social', hosts: ['bsky.app'], cobalt: true },
  { id: 'tiktok', name: 'TikTok', category: 'social', hosts: ['tiktok.com'], cobalt: true },
  {
    id: 'instagram',
    name: 'Instagram',
    category: 'social',
    hosts: ['instagram.com'],
    cobalt: true,
  },
  // The post page is unreadable (see reddit.js), but the HLS streams on v.redd.it are public.
  {
    id: 'reddit',
    name: 'Reddit',
    category: 'social',
    hosts: ['reddit.com', 'redd.it'],
    cobalt: { hosts: ['reddit.com', 'v.redd.it'] },
    ytdlp: { hosts: ['v.redd.it'] },
  },
  {
    id: 'facebook',
    name: 'Facebook',
    category: 'social',
    hosts: ['facebook.com', 'fb.watch'],
    cobalt: true,
  },
  // cobalt only reads clips; other twitch links route here and get a curated error.
  {
    id: 'twitch',
    name: 'Twitch',
    label: 'Twitch (clips)',
    category: 'social',
    hosts: ['twitch.tv'],
    cobalt: true,
  },
  {
    id: 'soundcloud',
    name: 'SoundCloud',
    category: 'social',
    hosts: ['soundcloud.com'],
    cobalt: true,
  },
  { id: 'tumblr', name: 'Tumblr', category: 'social', hosts: ['tumblr.com'], cobalt: true },
  {
    id: 'streamable',
    name: 'Streamable',
    category: 'social',
    hosts: ['streamable.com'],
    cobalt: true,
  },
  {
    id: 'dailymotion',
    name: 'Dailymotion',
    category: 'social',
    hosts: ['dailymotion.com', 'dai.ly'],
    cobalt: true,
  },
  { id: 'snapchat', name: 'Snapchat', category: 'social', hosts: ['snapchat.com'], cobalt: true },
  {
    id: 'youtube',
    name: 'YouTube',
    category: 'video',
    hosts: ['youtube.com', 'youtu.be'],
    cobalt: true,
    ytdlp: true,
  },
  { id: 'redgifs', name: 'RedGifs', category: 'adult', hosts: ['redgifs.com'], ytdlp: true },
  { id: 'imgur', name: 'Imgur', category: 'video', hosts: ['imgur.com'], ytdlp: true },
  { id: 'kick', name: 'Kick', category: 'video', hosts: ['kick.com'], ytdlp: true },
  { id: 'coub', name: 'Coub', category: 'video', hosts: ['coub.com'], ytdlp: true },
  { id: 'vimeo', name: 'Vimeo', category: 'video', hosts: ['vimeo.com'], ytdlp: true },
  { id: '9gag', name: '9GAG', category: 'social', hosts: ['9gag.com'], ytdlp: true },
  { id: 'rumble', name: 'Rumble', category: 'video', hosts: ['rumble.com'], ytdlp: true },
  {
    id: 'vk',
    name: 'VK Video',
    category: 'video',
    hosts: ['vk.com', 'vk.ru', 'vkvideo.ru'],
    ytdlp: true,
  },
  {
    id: 'niconico',
    name: 'Niconico',
    category: 'video',
    hosts: ['nicovideo.jp', 'nico.ms'],
    ytdlp: true,
  },
  {
    id: 'bilibili',
    name: 'Bilibili',
    category: 'video',
    hosts: ['bilibili.com', 'b23.tv'],
    ytdlp: true,
  },
  // Pass these through untouched: the `xsec_token` query param on an /explore/ link is load-bearing.
  {
    id: 'xiaohongshu',
    name: 'Xiaohongshu',
    category: 'social',
    hosts: ['xiaohongshu.com', 'xhslink.com'],
    ytdlp: true,
  },
  { id: 'medal', name: 'Medal', category: 'video', hosts: ['medal.tv'], ytdlp: true },
  { id: 'xvideos', name: 'XVideos', category: 'adult', hosts: ['xvideos.com'], ytdlp: true },
  { id: 'spankbang', name: 'SpankBang', category: 'adult', hosts: ['spankbang.com'], ytdlp: true },
  // Behind age-verification walls in some US states; they go through GEO_PROXY_URL when set.
  {
    id: 'pornhub',
    name: 'Pornhub',
    category: 'adult',
    hosts: ['pornhub.com'],
    ytdlp: { geoBlocked: true },
  },
  {
    id: 'xhamster',
    name: 'xHamster',
    category: 'adult',
    hosts: ['xhamster.com', 'xhamster.one', 'xhamster.desi', 'xhms.pro', 'xhday.com', 'xhvid.com'],
    ytdlp: { geoBlocked: true },
  },
  // Its CDN answers 410 Gone to any request without the site as referer.
  {
    id: 'redtube',
    name: 'RedTube',
    category: 'adult',
    hosts: ['redtube.com'],
    ytdlp: { geoBlocked: true, args: ['--referer', 'https://www.redtube.com/'] },
  },
  {
    id: 'eporner',
    name: 'Eporner',
    category: 'adult',
    hosts: ['eporner.com'],
    ytdlp: { geoBlocked: true },
  },
  {
    id: 'rule34video',
    name: 'Rule34Video',
    category: 'adult',
    hosts: ['rule34video.com'],
    // Its own extractor finds no formats; the page's player is plain enough for generic.
    ytdlp: { ies: 'default,-rule34video' },
  },
  // No extractor of their own; yt-dlp's generic one reads the page's player.
  {
    id: 'hentaigasm',
    name: 'Hentaigasm',
    category: 'adult',
    hosts: ['hentaigasm.com'],
    ytdlp: { ies: 'default', args: PARALLEL },
  },
  // Its own extractor hands the page to the generic one.
  {
    id: 'thisvid',
    name: 'ThisVid',
    category: 'adult',
    hosts: ['thisvid.com'],
    ytdlp: { ies: 'default' },
  },
  {
    id: 'bigassporn',
    name: 'BigAssPorn',
    category: 'adult',
    hosts: ['bigassporn.tv'],
    ytdlp: { ies: 'default', args: PARALLEL },
  },
  {
    id: 'gayporno',
    name: 'GayPorno.fm',
    category: 'adult',
    hosts: ['gayporno.fm'],
    ytdlp: { ies: 'default' },
  },
  {
    id: '3movs',
    name: '3Movs',
    category: 'adult',
    hosts: ['3movs.com'],
    ytdlp: { ies: 'default' },
  },
  {
    id: 'xcafe',
    name: 'xCafe',
    category: 'adult',
    hosts: ['xcafe.com'],
    ytdlp: { ies: 'default' },
  },
  {
    id: 'heavyfetish',
    name: 'HeavyFetish',
    category: 'adult',
    hosts: ['heavyfetish.com'],
    ytdlp: { ies: 'default', args: ['--replace-in-metadata', 'title', ' \\| HeavyFetish$', ''] },
  },
  {
    id: 'hentaihaven',
    name: 'Hentai Haven',
    category: 'adult',
    hosts: ['hentaihaven.xxx'],
    ytdlp: { ies: 'default', args: ['--replace-in-metadata', 'title', ' - Hentai Haven.*$', ''] },
  },
  {
    id: 'bandcamp',
    name: 'Bandcamp',
    category: 'video',
    hosts: ['bandcamp.com'],
    // Bandcamp challenges yt-dlp's default Chrome fingerprint (2026-11); Safari gets through.
    ytdlp: { args: ['--impersonate', 'safari'] },
  },
  {
    id: 'internet-archive',
    name: 'Internet Archive',
    category: 'video',
    hosts: ['archive.org'],
    ytdlp: true,
  },
  {
    id: 'bunny',
    name: 'Bunny Stream',
    category: 'video',
    hosts: ['iframe.mediadelivery.net', 'player.mediadelivery.net', 'video.bunnycdn.com'],
    ytdlp: true,
  },
  ...[
    ['deviantart', 'DeviantArt', 'deviantart.com'],
    ['artstation', 'ArtStation', 'artstation.com'],
    ['flickr', 'Flickr', 'flickr.com'],
    ['wallhaven', 'Wallhaven', 'wallhaven.cc'],
    ['mangadex', 'MangaDex', 'mangadex.org'],
    ['nhentai', 'nhentai', 'nhentai.net'],
    ['gofile', 'Gofile', 'gofile.io'],
    ['pixeldrain', 'Pixeldrain', 'pixeldrain.com'],
    ['erome', 'Erome', 'erome.com'],
  ].map(([id, name, host]) => ({
    id: `gallery-dl-${id}`,
    name,
    label: `${name} (gallery-dl)`,
    category: 'gallery',
    hosts: [host],
    galleryDl: true,
  })),
];

export const siteHosts = (...ids) =>
  SITES.filter(site => ids.includes(site.id)).flatMap(site => site.hosts);

// The sites one tool downloads, with that tool's own hosts and options merged in.
export const sitesFor = tool =>
  SITES.filter(site => site[tool]).map(site => ({
    ...site,
    ...site[tool],
    hosts: site[tool].hosts ?? site.hosts,
  }));
