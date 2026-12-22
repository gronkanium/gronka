# gronka

a discord bot that downloads media from social media platforms and urls, and converts video, audio and images between common formats.

## what it does

gronka downloads media from social media platforms or direct urls and converts files to compatible formats. files are removed after delivery.

### downloading media

download media from social platforms using the `/download` command:

- twitter/x
- tiktok
- instagram
- youtube
- reddit
- facebook
- twitch clips
- soundcloud
- spotify tracks and apple music songs: the same recording from jiosaavn at 320k when it lists it, otherwise the label's or artist's own youtube upload of the same version and length, untouched and tagged with the cover (their own audio is drm-only)
- spotify podcast episodes: the episode's own file from the show's public feed, tagged with the cover (shows only on spotify are drm-only)
- playlists and albums: a youtube playlist sends its first 10 videos; a soundcloud set, spotify album or playlist, or apple music album sends up to 25 tracks as one numbered zip. the reply says when a list was cut short or a track couldn't be found. a link to one video inside a playlist downloads just that video, and profiles are never downloaded as lists
- tumblr
- streamable
- dailymotion
- snapchat
- redgifs, imgur, kick, coub, 9gag, rumble, vk video, newgrounds, niconico, bilibili, bandcamp, archive.org, bunny stream embeds (via yt-dlp)
- pornhub, xvideos, xhamster (videos and shorts), redtube, youporn, rule34video, eporner, spankbang, hentaigasm, bigassporn, gayporno.fm, 3movs, xcafe, heavyfetish, thisvid, hentai haven (via yt-dlp)
- gofile folders, erome albums and pixeldrain files and lists (via gallery-dl)
- pinterest, including pin.it share links (via a dedicated extractor, not cobalt)
- threads posts: videos, photos and every slide of a carousel (read from the public post page)
- hentaigifz (via a dedicated page-scrape extractor, not cobalt)
- rule34.xxx posts: original images, gifs and videos from the public page, no API key needed
- google drive files: public videos, images and audio
- danbooru, e621, e926, yande.re, konachan (via their JSON APIs, not cobalt)

each of these sources can be individually turned on or off from the webui **sources** page (in the sidebar). a turned-off source refuses `/download` with a short message instead of downloading.

you can also download media from direct urls using `/convert` with a url parameter. the bot handles videos and images from most common sources.

### converting media

convert downloaded media or files you upload by choosing a compatible output format:

- video formats: mp4, mov, webm, avi, mkv
- image formats: png, jpg, jpeg, webp, gif
- audio formats: mp3, m4a, ogg, wav, flac

video can become GIF, MP4 or WebM, audio can change between MP3, M4A, OGG, WAV and FLAC, and images can become PNG, JPG, WebP or GIF. video and animated-image inputs can also produce a still frame.

`/convert` and right-click → apps → convert show a format picker. an explicit `format` skips the picker. GIF output can also be trimmed or optimized.

## getting started

- [[Quick-Start]] - get up and running in minutes
- [[Running-for-Free]] - the zero-cost setup path, from hardware to storage
- [[Installation]] - detailed installation instructions
- [[Configuration]] - configure environment variables
- [[Bot-Settings]] - live-editable settings in the webui
- [[Test-Bot]] - run separate test and production bots

## user guide

- [[Commands]] - complete command reference
- [[Docker-Deployment]] - deploy with docker
- [[Docker-Quick-Reference]] - quick docker commands
- [[R2-Storage]] - configure cloudflare r2 storage
- [[Cobalt-Integration]] - set up social media downloads
- [[Test-Bot]] - test and production bot separation

## troubleshooting

- [[Troubleshooting]] - common issues and solutions

## resources

- [github repository](https://github.com/gronkanium/gronka)
- [issues](https://github.com/gronkanium/gronka/issues)
- [changelog](https://github.com/gronkanium/gronka/blob/master/CHANGELOG.md)

## how it works

gronka consists of three components:

1. **discord bot** - the part that lives in your server, downloads media, and does the converting
2. **r2 storage** (optional) - files too big for a discord attachment are uploaded under a random name and deleted after a few hours to days, by size
3. **webui** (optional) - health, failures, workers and settings. it shows no users: gronka keeps nothing about who uses it, and only failed requests (link, error, steps tried) are kept, for 7 days

## license

MIT
