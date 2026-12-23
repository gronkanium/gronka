# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and versions are release dates (`YYYY.MM.DD`, `.N` for a later release the same day).

## [6.4.1](https://github.com/gronkanium/gronka/compare/v6.4.0...v6.4.1) (2026-12-23)


### Bug Fixes

* keep library errors out of manga messages and whole api keys out of the logs ([1c592c6](https://github.com/gronkanium/gronka/commit/1c592c619df03b1338a29c811f4d135fc56a89f2))
* text made of thousands of hyphens no longer stalls link parsing ([567d616](https://github.com/gronkanium/gronka/commit/567d616b1dd036294dad02480010aa0bafd40c37))
* **content:** forget a content answer after its minute instead of keeping up to 500 ([46e7a91](https://github.com/gronkanium/gronka/commit/46e7a91296cb7ec0a57d95ff29a75cc3be7c6251))
* **security:** a link that redirects inward can no longer reach other containers' ports ([be4d3ab](https://github.com/gronkanium/gronka/commit/be4d3abb6be5a9b67b9b2358b383d2b14ffc3e3f))
* **web:** 404 page, docs that match the api, bigger tap targets, one contact address ([7ed43b8](https://github.com/gronkanium/gronka/commit/7ed43b80213f5ae6804c1e5a5e7bce40667241f2))
* **web:** api keys get their full 50 requests, and a missing key, method or option says so ([ab0ddce](https://github.com/gronkanium/gronka/commit/ab0ddced47a472cb0b565b0abc117566cdace7ec))
* **web:** cancelling a download really stops it, and errors say whose fault it was ([af53e04](https://github.com/gronkanium/gronka/commit/af53e0441583aec4e6982ecfb6d5743ec4c25989))
* **web:** delete failure records after 7 days, as the privacy page says ([e601815](https://github.com/gronkanium/gronka/commit/e601815a7d8c60b75d5f44dce206894da8fe7ac0))
* **web:** files named as programs or pages save as .bin, stuck downloads stop, edge caches keep no copy ([10014ef](https://github.com/gronkanium/gronka/commit/10014ef076196e284516abeacf65b39db9a8bd41))
* **web:** the api key page keeps its size, never loses a new key, and checks a key before sending it ([cfb2cad](https://github.com/gronkanium/gronka/commit/cfb2cadb6cb44fb445460db2ce3462cc09c8e651))

## [6.4.0](https://github.com/gronkanium/gronka/compare/v6.3.13...v6.4.0) (2026-12-22)


### Features

* **download:** support YouPorn, and the spankbang.party and you-porn.com mirrors ([fbbb17d](https://github.com/gronkanium/gronka/commit/fbbb17d28aac4fdabd0ed2bc42877fd470d96b24))


### Bug Fixes

* send the Discord acknowledgement again when the first one hangs ([26ea9a2](https://github.com/gronkanium/gronka/commit/26ea9a26391a78b664563d66c010869f0c84c713))
* **convert:** fetch danbooru files with the user agent their CDN accepts ([10c49b5](https://github.com/gronkanium/gronka/commit/10c49b5d9ae0720f3582452207a7afbadd26754b))
* **download:** accept mp4 files a server labels application/mp4 ([1d7d6de](https://github.com/gronkanium/gronka/commit/1d7d6de1381fc7cc50c1936f11674da93d6249d7))
* **download:** open image results and video files behind Google and fxtwitter redirect links ([0584480](https://github.com/gronkanium/gronka/commit/05844809359a36a3d6351dd2fe5d9d62b46a7eb7))
* **download:** read bare v.redd.it links, and say when Reddit no longer has the video ([8ecd387](https://github.com/gronkanium/gronka/commit/8ecd3874faf9e119cc0e1fda3a4c9416021708df))
* **download:** read Google Drive's warning page once instead of asking for it again ([104f611](https://github.com/gronkanium/gronka/commit/104f611b08e51ce16f314ac44e6f4702f921c241))
* **download:** read Tenor links again after its page changed ([48a37dc](https://github.com/gronkanium/gronka/commit/48a37dc42f4a4107c16e7839f8aea7b071bc29b9))
* **download:** try a blocked TikTok post from its uploader's country before calling it deleted ([40305aa](https://github.com/gronkanium/gronka/commit/40305aa786423dea57fb1616fed72be6fd43bef9))
* **r2:** leave time to retry an upload whose first request stalls ([06baf27](https://github.com/gronkanium/gronka/commit/06baf27f2f8380a381ecf5fc7036a87b626a287e))

## [6.3.13](https://github.com/gronkanium/gronka/compare/v6.3.12...v6.3.13) (2026-12-21)


### Dependencies

* update npm packages in range, cloudflared 2026.12.2 ([3685b19](https://github.com/gronkanium/gronka/commit/3685b19f72934321a76b97e885cd063fa5b78668))

## [6.3.12](https://github.com/gronkanium/gronka/compare/v6.3.11...v6.3.12) (2026-12-21)


### Bug Fixes

* **download:** follow Google Drive's large-file warning form, and say when a file is over its download quota ([05cd1e1](https://github.com/gronkanium/gronka/commit/05cd1e15a44b6d56aac4ecf01900cc7c7b4fe529))

## [6.3.11](https://github.com/gronkanium/gronka/compare/v6.3.10...v6.3.11) (2026-12-21)


### Dependencies

* **deps:** bump curl-cffi from 0.17.0 to 0.17.1 in /docker ([#36](https://github.com/gronkanium/gronka/issues/36)) ([14201a3](https://github.com/gronkanium/gronka/commit/14201a34cf1cb13a1632a8e63e40289ae346c632))
* **deps:** bump idna from 3.21 to 3.22 in /docker ([#37](https://github.com/gronkanium/gronka/issues/37)) ([d539e65](https://github.com/gronkanium/gronka/commit/d539e652bb96bb51f7035a1b2d029c97fab62ea7))
* **deps:** bump the security-updates group with 6 updates ([#39](https://github.com/gronkanium/gronka/issues/39)) ([60299d8](https://github.com/gronkanium/gronka/commit/60299d8e65b4d811745d6d589b26590c0337fae7))
* **deps:** bump urllib3 from 2.8.0 to 2.8.1 in /docker ([#41](https://github.com/gronkanium/gronka/issues/41)) ([211b627](https://github.com/gronkanium/gronka/commit/211b627552ae7c74e8eaafe6d154509ae14af450))
* **deps:** bump yt-dlp from 2026.12.6 to 2026.12.12 in /docker ([#40](https://github.com/gronkanium/gronka/issues/40)) ([32a1713](https://github.com/gronkanium/gronka/commit/32a171350c05d85b85319c23eb38ec4d80e7a920))

## [6.3.10](https://github.com/gronkanium/gronka/compare/v6.3.9...v6.3.10) (2026-12-21)


### Bug Fixes

* **download:** read age-gated x posts through vxtwitter when the x session can't ([c2f6479](https://github.com/gronkanium/gronka/commit/c2f6479880129c459b2c566bb87e62dbb1830c7b))

## [6.3.9](https://github.com/gronkanium/gronka/compare/v6.3.8...v6.3.9) (2026-12-13)


### Bug Fixes

* **download:** claim the session browser's real Chrome and send x.com's own request headers to X ([297c29e](https://github.com/gronkanium/gronka/commit/297c29e5fca327d8600564f8c45a9acb15d3e8f4))

## [6.3.8](https://github.com/gronkanium/gronka/compare/v6.3.7...v6.3.8) (2026-12-13)


### Bug Fixes

* **download:** take Xiaohongshu off the site list, it now shows posts only to logged-in visitors ([c7a8105](https://github.com/gronkanium/gronka/commit/c7a8105a45171ba6455f048c6bb3c59335333099))

## [6.3.7](https://github.com/gronkanium/gronka/compare/v6.3.6...v6.3.7) (2026-12-08)


### Bug Fixes

* **download:** take Vimeo off the site list, it only serves encrypted streams without a login ([8a0aa3e](https://github.com/gronkanium/gronka/commit/8a0aa3e4ec433f056a3e0f098f4a533ac4ecd1d9))

## [6.3.6](https://github.com/gronkanium/gronka/compare/v6.3.5...v6.3.6) (2026-12-08)


### Bug Fixes

* **bot:** log when the Discord gateway drops and when it resumes ([460ce18](https://github.com/gronkanium/gronka/commit/460ce189efc8d46a867d425ff99dd5895aa379fd))

## [6.3.5](https://github.com/gronkanium/gronka/compare/v6.3.4...v6.3.5) (2026-12-08)


### Dependencies

* **deps:** bump cloudflare/cloudflared from 2026.11.2 to 2026.12.0 ([#33](https://github.com/gronkanium/gronka/issues/33)) ([62aec0a](https://github.com/gronkanium/gronka/commit/62aec0a6b6ef58f613ab82534b6950cbfdff95b5))

## [6.3.4](https://github.com/gronkanium/gronka/compare/v6.3.3...v6.3.4) (2026-12-08)


### Bug Fixes

* **jobs:** a timed-out job records what was still running, and stops trying extractors ([3f752b9](https://github.com/gronkanium/gronka/commit/3f752b9c5dcfcab24b985cd7e97d6ea315e0ed71))

## [6.3.3](https://github.com/gronkanium/gronka/compare/v6.3.2...v6.3.3) (2026-12-08)


### Bug Fixes

* **web:** a failed gronka.dev download or read leaves a failure record, like the bot ([2b1c6f5](https://github.com/gronkanium/gronka/commit/2b1c6f515166a0ac816028a51ba28034e3be22c4))

## [6.3.2](https://github.com/gronkanium/gronka/compare/v6.3.1...v6.3.2) (2026-12-08)


### Bug Fixes

* **download:** read xHamster videos again through its new format-link cipher ([460ab4a](https://github.com/gronkanium/gronka/commit/460ab4a002a2aaa68c30079574da5ffc44c7847e))

## [6.3.1](https://github.com/gronkanium/gronka/compare/v6.3.0...v6.3.1) (2026-12-08)


### Bug Fixes

* **download:** retry a region-locked TikTok post from the country its uploader posts from ([d99bce8](https://github.com/gronkanium/gronka/commit/d99bce8aa7ca45ff32937afbbf977fa6a767e929))
* **trim:** read a semicolon typed for a colon in start and end times ([bed058b](https://github.com/gronkanium/gronka/commit/bed058bcc22cc44ddddd3197607e8695e5b8d57c))

## [6.3.0](https://github.com/gronkanium/gronka/compare/v6.2.1...v6.3.0) (2026-12-08)


### Features

* **web:** add to discord link in the gronka.dev footer ([ca10a2d](https://github.com/gronkanium/gronka/commit/ca10a2d79840dc4ddd0501abbeebcd8165d835e3))

## [6.2.1](https://github.com/gronkanium/gronka/compare/v6.2.0...v6.2.1) (2026-12-08)


### Bug Fixes

* **download:** ask a share link twice when it answers without redirecting ([bcc60eb](https://github.com/gronkanium/gronka/commit/bcc60eb06eaa4a0f207a9ba6ef13a91406af6611))

## [6.2.0](https://github.com/gronkanium/gronka/compare/v6.1.0...v6.2.0) (2026-12-08)


### Features

* **download:** Ascent clips, read through their public clip API ([c871157](https://github.com/gronkanium/gronka/commit/c871157aaffd8084c1a954adb7b87578e1d25191))
* **download:** Vimeo and 9GAG; Vimeo pages download through the player, which needs no login ([3560ed9](https://github.com/gronkanium/gronka/commit/3560ed964fc8c5083af08f2d80adad6e4e9e2351))


### Bug Fixes

* **download:** follow Threads share links to their post ([6aad2d7](https://github.com/gronkanium/gronka/commit/6aad2d7169b4239e6b59ca82d785f370e048a5cf))


### Dependencies

* yt-dlp 2026.12.6, yt-dlp-ejs 0.9.0, gallery-dl 1.32.22 and the npm security group ([f1e7882](https://github.com/gronkanium/gronka/commit/f1e7882860ee9cd555d913bf12ee1a03e7a4245a))

## [6.1.0](https://github.com/gronkanium/gronka/compare/v6.0.0...v6.1.0) (2026-12-08)


### Features

* **download:** try any site yt-dlp or gallery-dl can read, not only listed ones ([c389795](https://github.com/gronkanium/gronka/commit/c3897958b54ac31e9f15b62ba63770373e8c7b8c))

## [6.0.0](https://github.com/gronkanium/gronka/compare/v5.4.0...v6.0.0) (2026-12-08)


### ⚠ BREAKING CHANGES

* remove /optimize; /convert's optimize option still shrinks gif output ([a68e1ea](https://github.com/gronkanium/gronka/commit/a68e1ea5a17e85c9a1f99479534e5f90d08498b3))


### Features

* remove /optimize; /convert's optimize option still shrinks gif output ([a68e1ea](https://github.com/gronkanium/gronka/commit/a68e1ea5a17e85c9a1f99479534e5f90d08498b3))


### Bug Fixes

* **web:** list every supported site on gronka.dev, checked against the source registry ([6fc1cce](https://github.com/gronkanium/gronka/commit/6fc1cce706fe135b7f8ba8c939667f7aa2929b6f))

## [5.4.0](https://github.com/gronkanium/gronka/compare/v5.3.4...v5.4.0) (2026-12-08)


### Features

* **download:** add HeavyFetish via yt-dlp ([56198cd](https://github.com/gronkanium/gronka/commit/56198cdb7a4fc05fe82025c709303d435c3bcf6d))


### Bug Fixes

* **bot:** record whether an expired command arrived late or was answered late ([5b3161d](https://github.com/gronkanium/gronka/commit/5b3161d497d9645b8b39f74f74c11287cb750c73))
* **commands:** register commands for server installs as well as user installs ([161654a](https://github.com/gronkanium/gronka/commit/161654aede3ee0e71a477295462a3a136388db21))


### Performance Improvements

* **docker:** cache package downloads across image builds ([b67f00e](https://github.com/gronkanium/gronka/commit/b67f00ed768dcc2218d8561cf0772762ddee0bea))
* **test:** run the e2e files and the unit suite side by side ([3a59328](https://github.com/gronkanium/gronka/commit/3a59328768e1269d057a5becf1461b601f09561f))


### Dependencies

* bump ws, cross-spawn and minimatch past their advisories ([a4f03bd](https://github.com/gronkanium/gronka/commit/a4f03bd690391e79712e18cc9f088bd338939bc7))

## [5.3.4](https://github.com/gronkanium/gronka/compare/v5.3.3...v5.3.4) (2026-12-08)


### Bug Fixes

* **deps:** bump cross-spawn to 7.1.0 for GHSA-ghv9-86vm-4v8m ([cb57d4a](https://github.com/gronkanium/gronka/commit/cb57d4a26d2a05f541da3083ab969efae2c36b63))
* **download:** a region-locked gallery-dl post reads as geo-blocked ([d23ce96](https://github.com/gronkanium/gronka/commit/d23ce96d5fd852f44c1c6461f23ea5463eefd65d))
* **instagram:** a checkpointed session is our failure, not a gone post ([a682adb](https://github.com/gronkanium/gronka/commit/a682adb7643ba63ca6bbf46aea661cd20a008876))
* **instagram:** follow instagram.com/share/ links to their post ([13f6eff](https://github.com/gronkanium/gronka/commit/13f6eff090f37dc64e0ff81101141ca748b714bd))

## [5.3.3](https://github.com/gronkanium/gronka/compare/v5.3.2...v5.3.3) (2026-12-01)


### Bug Fixes

* **convert:** a conversion past ffmpeg's time limit records that as its cause ([9ce0051](https://github.com/gronkanium/gronka/commit/9ce0051499eed2d42ed46cafd287d0645f75313e))
* **convert:** copy a video already in the target codecs instead of re-encoding it ([d5fccc2](https://github.com/gronkanium/gronka/commit/d5fccc29f18aaf581b55db553989c237195503bf))
* **docker:** retry a lost DNS answer after 1s, inside Discord's 3s window ([8bcd51b](https://github.com/gronkanium/gronka/commit/8bcd51b5cea3101bb5a4d2bee7b9b7af226a4474))


### Dependencies

* **deps:** bump cloudflare/cloudflared from 2026.11.1 to 2026.11.2 ([#30](https://github.com/gronkanium/gronka/issues/30)) ([ae4d623](https://github.com/gronkanium/gronka/commit/ae4d62394baef51a66546edac37ace1c37672148))
* **deps:** bump the security-updates group with 4 updates ([#31](https://github.com/gronkanium/gronka/issues/31)) ([0677f75](https://github.com/gronkanium/gronka/commit/0677f75345019972d32e94e1c1fbbad702fd5c22))

## [5.3.2](https://github.com/gronkanium/gronka/compare/v5.3.1...v5.3.2) (2026-11-29)


### Bug Fixes

* **download:** a clip download that stops writing for 3 minutes falls back instead of holding the job ([b82140c](https://github.com/gronkanium/gronka/commit/b82140cc4d11e4ea9f79ebc666df127537ddd109))
* **download:** a clip of a direct file over the size limit is cut from the link instead of refused ([f14c329](https://github.com/gronkanium/gronka/commit/f14c3291b1c7951c6b025f81eabb8608dbf6f50e))
* **download:** a TikTok post locked to its uploader's country retries through a vpn exit there ([5525118](https://github.com/gronkanium/gronka/commit/5525118974e56d59e767bbe87b64ec283509e4f4))
* **download:** a video the site is still processing says to try again soon (Streamable) ([67e9bfb](https://github.com/gronkanium/gronka/commit/67e9bfba920201a6b4fbc3e2d84445013ca48375))
* **download:** the vpn exits in Amsterdam by default, since xHamster now age-gates Canada ([9f29677](https://github.com/gronkanium/gronka/commit/9f29677016c8cedadff53e0a9d407b5011df4075))
* **storage:** retry an R2 request whose pooled connection was already closed ([36bd3f4](https://github.com/gronkanium/gronka/commit/36bd3f4ed482fb29d0cd7f6ac094f97102c17b4c))


### Dependencies

* **deps:** bump certifi from 2026.10.23 to 2026.11.20 in /docker ([#25](https://github.com/gronkanium/gronka/issues/25)) ([2eb0345](https://github.com/gronkanium/gronka/commit/2eb0345f2b14e64af3e366fe96123dee4d3f1ec9))
* **deps:** bump charset-normalizer from 3.5.2 to 3.5.3 in /docker ([#27](https://github.com/gronkanium/gronka/issues/27)) ([0c3ca23](https://github.com/gronkanium/gronka/commit/0c3ca23e3e6740102ba8b296a3ad88f5d58ea7a7))
* **deps:** bump gallery-dl from 1.32.20 to 1.32.21 in /docker ([#26](https://github.com/gronkanium/gronka/issues/26)) ([d8c3058](https://github.com/gronkanium/gronka/commit/d8c3058acec8ec98e4e6ce5e01a0af5d71b45f6f))
* **deps:** bump the security-updates group across 1 directory with 5 updates ([#29](https://github.com/gronkanium/gronka/issues/29)) ([a3663b7](https://github.com/gronkanium/gronka/commit/a3663b7178a32ccbb9373019aa56d84ede556c95))
* **deps:** bump yt-dlp from 2026.10.26 to 2026.11.23 in /docker ([#28](https://github.com/gronkanium/gronka/issues/28)) ([b8187f3](https://github.com/gronkanium/gronka/commit/b8187f343042ecd41c183cccbeee1316fb7342ba))

## [5.3.1](https://github.com/gronkanium/gronka/compare/v5.3.0...v5.3.1) (2026-11-24)


### Bug Fixes

* **booru:** read e621's new post shape, where files, stats and tags moved ([4338ae4](https://github.com/gronkanium/gronka/commit/4338ae4bd0f292a81ffbfc569dafda8c70386e61))
* **convert:** ffmpeg honors a caller's deadline again, so a GIF gets one 5 minute budget for both passes ([7446f63](https://github.com/gronkanium/gronka/commit/7446f630fc0e5de0ecd309d0145f8db279deac3b))
* **download:** a 410 Gone from a site's API reads as a deleted post (RedGifs) ([3c28de3](https://github.com/gronkanium/gronka/commit/3c28de3b329b64670c9304ad4dbf47107cbc4aa7))
* **download:** a private Google Drive file says it is not shared, and a non-media answer records what came back ([c1b5947](https://github.com/gronkanium/gronka/commit/c1b59479612b1c3052faad64e071c0cd8be3ed2d))
* **download:** a removed Snapchat snap reads as gone instead of a failed download ([e0952b9](https://github.com/gronkanium/gronka/commit/e0952b968d7bd71fb7cc10ba7046fc59f863738d))
* **download:** Bandcamp gets a Safari fingerprint, since it now challenges Chrome's ([d8fd423](https://github.com/gronkanium/gronka/commit/d8fd423e463b3f1842ea0b1e44450c0d0dedfe6b))
* **download:** Medal clips get a minute to publish before the bot gives up ([1ee051c](https://github.com/gronkanium/gronka/commit/1ee051cd7c3d095231f89d0da37a25fc83480c51))
* **download:** Snapchat /t/ share links resolve to the snap they point at ([c6069c7](https://github.com/gronkanium/gronka/commit/c6069c726f2d110a481edafc7894ac058a534116))
* **download:** Tumblr .pnj image links download directly instead of failing in yt-dlp ([357d02e](https://github.com/gronkanium/gronka/commit/357d02ebd66a10bf2e66d7aa300fe3d5fb8c1ee7))


### Dependencies

* **deps:** bump the security-updates group across 1 directory with 5 updates ([78ccb76](https://github.com/gronkanium/gronka/commit/78ccb76bfceb937239f9c98035edf2d0b6c1ff86))

## [5.3.0](https://github.com/gronkanium/gronka/compare/v5.2.0...v5.3.0) (2026-11-23)


### Features

* **download:** ThisVid, with a Chrome fingerprint since it refuses yt-dlp's own ([b4c66c1](https://github.com/gronkanium/gronka/commit/b4c66c1fd3b7cbe2861b27b54f0ea97297d7e4b2))
* **download:** xHamster shorts, read by our own yt-dlp extractor ([739d61b](https://github.com/gronkanium/gronka/commit/739d61b0f25e82c4a9128f3b268b5036985f8ed6))


### Bug Fixes

* **download:** a slow host gets the job's remaining time, not yt-dlp's fixed 5 minutes ([7df425e](https://github.com/gronkanium/gronka/commit/7df425e74c31035b728ca0a10fc35f53d9172e6d))
* **download:** three connections at once for hosts that hold each one to ~300 KB/s ([c375ade](https://github.com/gronkanium/gronka/commit/c375ade76b72318da0922aa5722a47df4ce98a68))

## [5.2.0](https://github.com/gronkanium/gronka/compare/v5.1.0...v5.2.0) (2026-11-23)


### Features

* **download:** vk video, 3movs, xcafe and every numbered xhamster mirror ([11d6410](https://github.com/gronkanium/gronka/commit/11d64108ef95a8637164e939338ae8126685f8e7))


### Bug Fixes

* **apple-music:** read songs from the lookup API and report a removed song as gone ([c110cb1](https://github.com/gronkanium/gronka/commit/c110cb1d090e9797ed3439c3e220a6d12c1eabea))
* **convert:** a conversion past ffmpeg's 5 minute limit says it took too long ([3b0d8f0](https://github.com/gronkanium/gronka/commit/3b0d8f05daa271cf0206976bab7447fcbd1d6d87))
* **discord:** expired-interaction log splits late delivery from a slow ack ([2333dba](https://github.com/gronkanium/gronka/commit/2333dbafe8cf9e34540287fb5a8763d911f0f4de))
* **download:** a quote post with no media of its own downloads the quoted post's media ([9752b26](https://github.com/gronkanium/gronka/commit/9752b26f18d34c4a0654c1b686afbe4243595a5e))
* **download:** fold every xHamster mirror domain onto xhamster.com ([4e5ce82](https://github.com/gronkanium/gronka/commit/4e5ce82a20197e327a8fbfce2980c50b50bafb13))
* **music:** match titles with a dash whole and never take another cut of a song ([94abcc2](https://github.com/gronkanium/gronka/commit/94abcc2fd33bbbc3f39fca08c0ef2cbd73b9ee73))


### Dependencies

* **deps:** bump cloudflare/cloudflared from 2026.10.7 to 2026.11.0 ([#15](https://github.com/gronkanium/gronka/issues/15)) ([7b5d4f8](https://github.com/gronkanium/gronka/commit/7b5d4f8070c230baef44cece4b79a1de00addab4))
* **deps:** bump cloudflare/cloudflared from 2026.11.0 to 2026.11.1 ([#18](https://github.com/gronkanium/gronka/issues/18)) ([1ca3fb5](https://github.com/gronkanium/gronka/commit/1ca3fb5dcbde488fb8d389a3696a3a764e2b78d2))
* **deps:** bump gallery-dl from 1.32.19 to 1.32.20 in /docker ([#17](https://github.com/gronkanium/gronka/issues/17)) ([4653260](https://github.com/gronkanium/gronka/commit/465326029b368febd04015558e268626e0e881b8))
* **deps:** bump the security-updates group with 9 updates ([#16](https://github.com/gronkanium/gronka/issues/16)) ([915ddf3](https://github.com/gronkanium/gronka/commit/915ddf3224d51d9ac9dbc0942d2664966faa78e0))

## [5.1.0](https://github.com/gronkanium/gronka/compare/v5.0.1...v5.1.0) (2026-11-14)


### Features

* **content:** read any web page, playlists and albums, and threads posts ([b64f199](https://github.com/gronkanium/gronka/commit/b64f199be0ece256360759caba71ad5aa7773ce3))
* **download:** hentai haven episodes, with old .com and series links sent to episode 1 ([143f09a](https://github.com/gronkanium/gronka/commit/143f09abd8657ec1cc955d4b5279cb6f347a7c8b))
* **download:** hentaigasm, bigassporn, gayporno.fm, xHamster mirrors, yurisex links ([591ae4f](https://github.com/gronkanium/gronka/commit/591ae4ffff1d02667cc479def4449b8a9f5069d5))
* **download:** playlists and albums: a playlist's first 10 videos, or up to 25 tracks as one zip ([6e762a5](https://github.com/gronkanium/gronka/commit/6e762a5dafb53a803cf65ed09a0ad4d808db93c1))
* **download:** region-blocked videos retry through a Mullvad relay in an allowed country ([1023c48](https://github.com/gronkanium/gronka/commit/1023c48559c1e25d0448ca30fb2b3ab839b3e6a6))
* **download:** Spotify podcast episodes from the show's public feed ([fea7392](https://github.com/gronkanium/gronka/commit/fea73924426942fa531380813bb5a9108b3e4582))
* **webui:** skeleton loaders for the bot page, stats, charts and status pills ([238290b](https://github.com/gronkanium/gronka/commit/238290bc8c8105a7faffddf9f38adfb9ea270df4))


### Bug Fixes

* **content:** resolve short and mirror links first, and only call a read truncated when comments were asked for ([db3901c](https://github.com/gronkanium/gronka/commit/db3901c938322a458a7f163d6ce6a92b6383c883))
* **content:** t.co links resolve to what they point at, and a youtube read is truncated only when comments were left out ([1259375](https://github.com/gronkanium/gronka/commit/12593752296d1416c7eda509e9646961214f99ec))
* **links:** a Google image result opens its page when a source reads it ([87e3036](https://github.com/gronkanium/gronka/commit/87e3036d8cb72532cfc7af4e7f4bb79432538b1d))
* **pinterest:** retry a slow pin.it hop and record why it failed ([f8a6bf5](https://github.com/gronkanium/gronka/commit/f8a6bf5762b0c9ebeeb696403e265f668f7c01bd))
* **x:** report a refused X session instead of a logged-out "no video" ([8b2a2bb](https://github.com/gronkanium/gronka/commit/8b2a2bba8fd4dd75baaa3796db769511903cd098))
* **ytdlp:** name region-blocked videos instead of retrying them ([c8c9913](https://github.com/gronkanium/gronka/commit/c8c99138439e38421b939d5a88edbcbff7107cf6))

## [5.0.1](https://github.com/gronkanium/gronka/compare/v5.0.0...v5.0.1) (2026-11-11)


### Bug Fixes

* **docker:** run the worker under an init so a lost ffmpeg gets reaped ([37ec7ca](https://github.com/gronkanium/gronka/commit/37ec7caa0593e3a8bba7a7964be3de8ebf408342))

## [5.0.0](https://github.com/gronkanium/gronka/compare/v2026.11.03.3...v5.0.0) (2026-11-11)


### ⚠ BREAKING CHANGES

* release with semantic versions (vX.Y.Z) again ([8f27350](https://github.com/gronkanium/gronka/commit/8f27350f800154ba9d6675d8c98a66d7310a91f3))
* slash commands only, mention commands removed ([d7a6d40](https://github.com/gronkanium/gronka/commit/d7a6d40b3a43fd9c25cc112753abdb051ea4d758))
* **download:** remove the mp3 option, /convert turns a download into an mp3 ([6cceec3](https://github.com/gronkanium/gronka/commit/6cceec30c6fbf4637abcbcd07188c2ca78d8e277))


### Features

* random file names for every upload instead of gronka.ext ([8d0ee5b](https://github.com/gronkanium/gronka/commit/8d0ee5bcdf39013ec53f182cc6f9b230fadc43e2))
* slash commands only, mention commands removed ([d7a6d40](https://github.com/gronkanium/gronka/commit/d7a6d40b3a43fd9c25cc112753abdb051ea4d758))
* upload form for empty commands, clearer refusals, `link` option ([9a5e693](https://github.com/gronkanium/gronka/commit/9a5e69320179e7d17f3e6d1ef73b8d6f089040ea))
* **apple-music:** apple music song links download as tagged audio ([237d118](https://github.com/gronkanium/gronka/commit/237d11879f3e337e3c0cca5868c0a7e7dd397135))
* **convert:** components v2 picker card with a live expiry countdown ([0c70347](https://github.com/gronkanium/gronka/commit/0c7034777d0aeabcda501c8ea9cf02992fa60d77))
* **download:** add SpankBang via yt-dlp ([#7](https://github.com/gronkanium/gronka/issues/7)) ([40c28a4](https://github.com/gronkanium/gronka/commit/40c28a44e77349e7a43afcd6bd0524d3fefa9ec0))
* **modals:** optimize compression presets, label layout in every modal ([b046501](https://github.com/gronkanium/gronka/commit/b0465014e64c856c6c0c759a3f687f45fd0f21f9))
* **music:** DRM-only tracks from JioSaavn at 320k, no mp3 re-encode ([217d77c](https://github.com/gronkanium/gronka/commit/217d77cdeb78cf7f7ae177911db7b8e89f4f2346))
* **webui:** Bot page for name, avatar, banner, about me and status ([191016d](https://github.com/gronkanium/gronka/commit/191016dd661a8d9dfc773a6ba407c037f812712c))
* **webui:** issue filters back, warnings shown, register commands ([f5cff39](https://github.com/gronkanium/gronka/commit/f5cff39e9404b5fbcb10d1e80c4f94f22748f17c))


### Bug Fixes

* record why X no-media, Instagram story and prefix command failures failed ([#9](https://github.com/gronkanium/gronka/issues/9)) ([846963d](https://github.com/gronkanium/gronka/commit/846963d3c51b35c8cbe0f10ea6675f776f42e0ed))
* take the upload limit only from Discord, drop DISCORD_SIZE_LIMIT ([1db41e6](https://github.com/gronkanium/gronka/commit/1db41e68c31c6b2a558404119bc5c3802a1adf78))
* **config:** no prod R2 for the test bot, compose passes documented settings ([d91864f](https://github.com/gronkanium/gronka/commit/d91864f8571c1461359ea8a41d9b4e43e5208111))
* **download:** acknowledge Discord before resolving short links ([74e6c0b](https://github.com/gronkanium/gronka/commit/74e6c0bbb5dd800aeeeda5443ec7e3f640431fd4))
* **download:** download Snapchat shared snaps from share.snapchat.com ([a130b99](https://github.com/gronkanium/gronka/commit/a130b9915a9878a1125ab9f7cd35d1511207eb88))
* **download:** fall back to a direct download for file links on yt-dlp sites ([79474de](https://github.com/gronkanium/gronka/commit/79474deacd39347c3ed4d3f570ea020faa1287b2))
* **download:** fall back to a full download when a clip times out, and kill its ffmpeg ([#11](https://github.com/gronkanium/gronka/issues/11)) ([8012d72](https://github.com/gronkanium/gronka/commit/8012d72d7f1ef8bd2d537576b639a068c3fc1529))
* **download:** keep a trailing underscore that belongs to the link ([#8](https://github.com/gronkanium/gronka/issues/8)) ([f31a7a3](https://github.com/gronkanium/gronka/commit/f31a7a3041ca69568dcacf1896577c1520d948da))
* **download:** read a YouTube video removed for a policy as gone, without a retry ([#12](https://github.com/gronkanium/gronka/issues/12)) ([6d5517d](https://github.com/gronkanium/gronka/commit/6d5517d5564af020789aaf16514ffde6cd5d658c))
* **download:** read yt-dlp failures through one table for downloads and video pages ([#12](https://github.com/gronkanium/gronka/issues/12)) ([6d5517d](https://github.com/gronkanium/gronka/commit/6d5517d5564af020789aaf16514ffde6cd5d658c))
* **download:** retry an IP-blocked TikTok post through the vpn before calling it gone ([#13](https://github.com/gronkanium/gronka/issues/13)) ([cbed012](https://github.com/gronkanium/gronka/commit/cbed012b9a7ea49b030e8f9b2ca9867ebc624a4a))
* **download:** try yt-dlp when the Medal API keeps refusing a clip ([#6](https://github.com/gronkanium/gronka/issues/6)) ([796f53a](https://github.com/gronkanium/gronka/commit/796f53a55daad22bfddc7e84ce69be48a04f4ca9))
* **instagram:** reuse a story user's id instead of looking it up every time ([#10](https://github.com/gronkanium/gronka/issues/10)) ([e8f2c37](https://github.com/gronkanium/gronka/commit/e8f2c377e1f9efca0c4caff7c5749832626a1ab7))
* **music:** matched tracks go out as they are, with cover and tags ([4d3e93d](https://github.com/gronkanium/gronka/commit/4d3e93d7f9bf436209341b892829543079b61f1f))
* **music:** send matched songs without the explanation text ([8660a6b](https://github.com/gronkanium/gronka/commit/8660a6b5cda5635dcd30479d942c18800664fb3c))
* **music:** stricter artist match, JioSaavn link check and failure cause ([bd764f8](https://github.com/gronkanium/gronka/commit/bd764f8ab6715d08558793d6b354c9362b847ce0))
* **presence:** clearing the custom status clears it on Discord ([d90116b](https://github.com/gronkanium/gronka/commit/d90116b1b473c3c5f2fafb57385291f79afcaf61))


### Dependencies

* **deps:** bump gallery-dl from 1.32.18 to 1.32.19 in /docker ([#14](https://github.com/gronkanium/gronka/issues/14)) ([af84799](https://github.com/gronkanium/gronka/commit/af8479981879fe5f2e4b55a2a29e71ee9d00add9))
* **deps:** bump the security-updates group with 7 updates ([#5](https://github.com/gronkanium/gronka/issues/5)) ([2727842](https://github.com/gronkanium/gronka/commit/272784268ba2bbf4b695639d0daf0a99df54557a))

## [2026.11.03.3](https://github.com/gronkanium/gronka/compare/v2026.11.03.2...v2026.11.03.3) (2026-11-03)


### Bug Fixes

* **download:** read Snapchat Spotlight videos from the page's og:video ([91371f9](https://github.com/gronkanium/gronka/commit/91371f927c13df639033f393f9a9495d21132d50))

## [2026.11.03.2](https://github.com/gronkanium/gronka/compare/v2026.11.03.1...v2026.11.03.2) (2026-11-03)


### Bug Fixes

* **download:** stop rewriting Snapchat spotlight links to the bare page, which has no video data ([66e5218](https://github.com/gronkanium/gronka/commit/66e5218de01c9056913d11cd5cd225a10aab65f9))

## [2026.11.03.1](https://github.com/gronkanium/gronka/compare/v2026.11.03...v2026.11.03.1) (2026-11-03)


### Bug Fixes

* **web:** list google drive, pixeldrain, eporner and bunny stream in the site generator ([b63afb2](https://github.com/gronkanium/gronka/commit/b63afb240f583105f03e153acd1c0bf27768fc51))


### Dependencies

* **deps:** bump cloudflare/cloudflared from 2026.10.3 to 2026.10.7 ([bd1ca2d](https://github.com/gronkanium/gronka/commit/bd1ca2d3c84b96dffaf4bb5223f9e6df6d03472c))
* **deps:** bump cloudflare/cloudflared from 2026.10.3 to 2026.10.7 ([15d5ed4](https://github.com/gronkanium/gronka/commit/15d5ed450fa42f55f753d4afa251626f8b890de3))
* **deps:** bump curl-cffi from 0.16.3 to 0.17.0 in /docker ([66a26a3](https://github.com/gronkanium/gronka/commit/66a26a3dc24a5147e0f9745ae50ab2848ac2f3f9))
* **deps:** bump curl-cffi from 0.16.3 to 0.17.0 in /docker ([940ebd8](https://github.com/gronkanium/gronka/commit/940ebd8bc0c46d9d032f781373e1480401673903))
* **deps:** bump gallery-dl from 1.32.17 to 1.32.18 in /docker ([5c043af](https://github.com/gronkanium/gronka/commit/5c043af6e0a0ea9cdeb6413a94a54b72281ce2df))
* **deps:** bump gallery-dl from 1.32.17 to 1.32.18 in /docker ([f102d1f](https://github.com/gronkanium/gronka/commit/f102d1f24a17ec2b585d37d73f1228ad8a5734f2))
* **deps:** bump the security-updates group with 8 updates ([1a16893](https://github.com/gronkanium/gronka/commit/1a168939e5bfb7a04fe848f3b3968299c1ee8b17))
* **deps:** bump the security-updates group with 8 updates ([36f2ef5](https://github.com/gronkanium/gronka/commit/36f2ef59717d2243d6cc2e4de9e9944d4dbc0f5a))

## [2026.11.03](https://github.com/gronkanium/gronka/compare/v2026.11.01.4...v2026.11.03) (2026-11-03)


### Features

* **download:** add Bunny Stream embeds via yt-dlp ([416b9ef](https://github.com/gronkanium/gronka/commit/416b9ef58aa40d8ba5ac2417f6ca1284bfb78a64))


### Bug Fixes

* long gifs, over-limit videos, Bunny Stream, Snapchat Spotlight ([f3aeaa5](https://github.com/gronkanium/gronka/commit/f3aeaa513f3c8586fe9c72da83d1ec84abb5b483))
* **convert:** scale long gifs to fit the encode time and sample the palette ([7a95d36](https://github.com/gronkanium/gronka/commit/7a95d360735c2a046d0c7eb3b57c24a381a2e2a5))
* **download:** refetch an over-limit video in the best format that fits, and say so ([5a609f1](https://github.com/gronkanium/gronka/commit/5a609f14f7266a76aeff84b4bc71304c9e0447cf))


### Dependencies

* bump yt-dlp to 2026.10.26, fixing Snapchat Spotlight ([6781250](https://github.com/gronkanium/gronka/commit/6781250d9e29eefe6503574865c09bd89feb1044))

## [2026.11.01.4](https://github.com/gronkanium/gronka/compare/v2026.11.01.3...v2026.11.01.4) (2026-11-01)


### Features

* **download:** add Eporner via yt-dlp through the geo proxy ([c0cfb56](https://github.com/gronkanium/gronka/commit/c0cfb566a6e25311fb656f3195146a2a15e8a63d))
* **download:** add Google Drive public file links ([d2d5cec](https://github.com/gronkanium/gronka/commit/d2d5cec91e8a87459b69ea4bab15e904e02b6696))
* **download:** add Pixeldrain files, lists and folders via gallery-dl ([e834426](https://github.com/gronkanium/gronka/commit/e834426028fca070ce322b513ce0c85c9dbd899d))
* **download:** Spotify track links as tagged mp3s via YouTube ([f64ce2b](https://github.com/gronkanium/gronka/commit/f64ce2b91dfd786cb892774124f5300b70ed376d))
* **download:** unwrap google.com/url and google.com/goto redirect links ([cfe6997](https://github.com/gronkanium/gronka/commit/cfe699749f269ce00494e6b15457f088d1994d3c))


### Bug Fixes

* a reply deleted before delivery is not a failure ([8eb35c5](https://github.com/gronkanium/gronka/commit/8eb35c51f4edefacbad5cb6d29f9130f062193ec))
* **download:** accept youtube-nocookie.com embed links as YouTube ([f60ea50](https://github.com/gronkanium/gronka/commit/f60ea507929b887166e4cad1604438976afc3295))
* **download:** fetch X videos and gifs from video.twimg.com with an x.com referer ([e689664](https://github.com/gronkanium/gronka/commit/e68966401e158624378f2bfbb712f496cff5709a))
* **download:** follow on.soundcloud.com and nico.ms share links before routing ([1f5633c](https://github.com/gronkanium/gronka/commit/1f5633c2b58f1806b21983535288c2b316bb853b))
* **download:** read redd.it and reddit.com/gallery/ links as the post they name ([7de0971](https://github.com/gronkanium/gronka/commit/7de0971996d712a74781e5aedf2fff2ceebaecb1))
* **download:** read YouTube's "This video is unavailable" as a gone video, not a failure ([886ac05](https://github.com/gronkanium/gronka/commit/886ac05ce4e5d9a6a03c68f2725980b0ab839110))
* **download:** send every slide of an Instagram carousel from the session extractor ([8d63e9f](https://github.com/gronkanium/gronka/commit/8d63e9f987dd9d5342f1a531f2aa8f4625ccc84e))
* **download:** send TikTok story links to cobalt without their 1 KB of share params ([f67aa6a](https://github.com/gronkanium/gronka/commit/f67aa6afa36c48bc1b6049fe78a22bc3682b61bb))
* **download:** take only the first entry of a set, album or playlist link ([4d4dca6](https://github.com/gronkanium/gronka/commit/4d4dca6c734c8649fc50947eef3d8e77112e929f))
* **download:** TikTok stories, wrong-file fallbacks, and new sources ([2f56ac6](https://github.com/gronkanium/gronka/commit/2f56ac6005df89d960b2c8f1bb61e10f8de8582a))
* **instagram:** say a dead highlight is gone and record Instagram's own reason ([fe0c3bc](https://github.com/gronkanium/gronka/commit/fe0c3bc54ffc2649d32e8415ff90a2201cd389eb))
* **x:** record a post X has no record of as nonexistent, not an empty answer ([6d7bab1](https://github.com/gronkanium/gronka/commit/6d7bab10c37a22bd42491a1c943bd09ff876bd8b))

## [2026.11.01.3](https://github.com/gronkanium/gronka/compare/v2026.11.01.2...v2026.11.01.3) (2026-11-01)


### Features

* **info:** lay the embed out as fields with avatar, links and footer ([5981df6](https://github.com/gronkanium/gronka/commit/5981df680479659c36f61ed636c6e07b23fff2c8))


### Bug Fixes

* **web:** drop sandbox from dl links so Safari's View player keeps its controls ([c47c8be](https://github.com/gronkanium/gronka/commit/c47c8be26f90ac01258018ceb1ff558e6c186422))
* **web:** save through the dl link so iOS always prompts, and let View play it ([#219](https://github.com/gronkanium/gronka/issues/219)) ([0fb0bbe](https://github.com/gronkanium/gronka/commit/0fb0bbebda908cf1d677f299ce4027d71fcea578))

## [2026.11.01.2](https://github.com/gronkanium/gronka/compare/v2026.11.01.1...v2026.11.01.2) (2026-11-01)


### Bug Fixes

* **webui:** drop silent workers after a minute and rework the workers page ([#218](https://github.com/gronkanium/gronka/issues/218)) ([8ff2227](https://github.com/gronkanium/gronka/commit/8ff222776528fcd58c2fd523b0b1bffcd53d0148))

## [2026.11.01.1](https://github.com/gronkanium/gronka/compare/v2026.11.01...v2026.11.01.1) (2026-11-01)


### Features

* **info:** show version, memory, uptime, queue and runtime instead of storage stats ([#217](https://github.com/gronkanium/gronka/issues/217)) ([adf00c5](https://github.com/gronkanium/gronka/commit/adf00c5bc160a45bdafcf7d49bdab26ec99f4dc5))


### Bug Fixes

* **download:** resolve TikTok Lite /t/ short links like tiktok.com ones ([47ae689](https://github.com/gronkanium/gronka/commit/47ae6899616a3d1c032d1d798ddd7ed408857b91))

## [2026.11.01](https://github.com/gronkanium/gronka/compare/v2026.10.31...v2026.11.01) (2026-11-01)


### Features

* **download:** restore rule34.xxx post downloads ([#216](https://github.com/gronkanium/gronka/issues/216)) ([b562f5a](https://github.com/gronkanium/gronka/commit/b562f5ab8f894667167324307589f9ed351505dd))


### Bug Fixes

* **download:** retry transient page fetches once in fetchPage, pin every resolved address ([#216](https://github.com/gronkanium/gronka/issues/216)) ([b562f5a](https://github.com/gronkanium/gronka/commit/b562f5ab8f894667167324307589f9ed351505dd))

## [2026.10.31](https://github.com/gronkanium/gronka/compare/v2026.10.30.1...v2026.10.31) (2026-10-31)


### Features

* **web:** link the GitHub repo beside the Discord icon ([#215](https://github.com/gronkanium/gronka/issues/215)) ([7ed6d4f](https://github.com/gronkanium/gronka/commit/7ed6d4f7ff2e430522dfaf94f08d3b51874672d7))


### Bug Fixes

* **web:** remove the Discord bot promotion below the form ([#215](https://github.com/gronkanium/gronka/issues/215)) ([7ed6d4f](https://github.com/gronkanium/gronka/commit/7ed6d4f7ff2e430522dfaf94f08d3b51874672d7))


### Dependencies

* patch follow-redirects and minimatch audit findings ([#215](https://github.com/gronkanium/gronka/issues/215)) ([7ed6d4f](https://github.com/gronkanium/gronka/commit/7ed6d4f7ff2e430522dfaf94f08d3b51874672d7))

## [2026.10.30.1](https://github.com/gronkanium/gronka/compare/v2026.10.30...v2026.10.30.1) (2026-10-30)


### Features

* **web:** redirect web.gronka.dev and www.gronka.dev to gronka.dev ([#214](https://github.com/gronkanium/gronka/issues/214)) ([852f9c7](https://github.com/gronkanium/gronka/commit/852f9c7e1676e294b6c0090a2dccef33fd307ec5))
* **web:** serve the downloader at gronka.dev, with links to the discord bot ([#214](https://github.com/gronkanium/gronka/issues/214)) ([852f9c7](https://github.com/gronkanium/gronka/commit/852f9c7e1676e294b6c0090a2dccef33fd307ec5))

## [2026.10.30](https://github.com/gronkanium/gronka/compare/v2026.10.28...v2026.10.30) (2026-10-30)


### ⚠ BREAKING CHANGES

* drop the video length limit, refuse live streams in the download run ([#210](https://github.com/gronkanium/gronka/issues/210)) ([965ffdd](https://github.com/gronkanium/gronka/commit/965ffddb11cdb6ed98f2753ffb3cfa327b96d8e8))
* one size limit for every download, enforced where bytes are written ([#210](https://github.com/gronkanium/gronka/issues/210)) ([965ffdd](https://github.com/gronkanium/gronka/commit/965ffddb11cdb6ed98f2753ffb3cfa327b96d8e8))


### Features

* drop the video length limit, refuse live streams in the download run ([#210](https://github.com/gronkanium/gronka/issues/210)) ([965ffdd](https://github.com/gronkanium/gronka/commit/965ffddb11cdb6ed98f2753ffb3cfa327b96d8e8))


### Bug Fixes

* cancelling a job stops its SoundCloud and stream-info subprocesses ([#210](https://github.com/gronkanium/gronka/issues/210)) ([965ffdd](https://github.com/gronkanium/gronka/commit/965ffddb11cdb6ed98f2753ffb3cfa327b96d8e8))
* clamp alert paging, escape search wildcards, add a CSP and drop error details from webui 500s ([#212](https://github.com/gronkanium/gronka/issues/212)) ([4daf4f4](https://github.com/gronkanium/gronka/commit/4daf4f4ae86ee6688c49259c00e89182ec3075cc))
* fence cobalt and gronka-web egress with contain.sh like the bot containers ([#212](https://github.com/gronkanium/gronka/issues/212)) ([4daf4f4](https://github.com/gronkanium/gronka/commit/4daf4f4ae86ee6688c49259c00e89182ec3075cc))
* guard URLs cobalt hands back and refuse non-JSON source-check runs ([#212](https://github.com/gronkanium/gronka/issues/212)) ([4daf4f4](https://github.com/gronkanium/gronka/commit/4daf4f4ae86ee6688c49259c00e89182ec3075cc))
* keep link tokens, the mega key and cookie lines out of failure records, cap gallery disk use and jobs per worker ([#212](https://github.com/gronkanium/gronka/issues/212)) ([4daf4f4](https://github.com/gronkanium/gronka/commit/4daf4f4ae86ee6688c49259c00e89182ec3075cc))
* one size limit for every download, enforced where bytes are written ([#210](https://github.com/gronkanium/gronka/issues/210)) ([965ffdd](https://github.com/gronkanium/gronka/commit/965ffddb11cdb6ed98f2753ffb3cfa327b96d8e8))
* pin cookie request hosts through the URL parser, not a regex ([#212](https://github.com/gronkanium/gronka/issues/212)) ([4daf4f4](https://github.com/gronkanium/gronka/commit/4daf4f4ae86ee6688c49259c00e89182ec3075cc))
* pin reddit and deviantart cookie requests to www and cap api response sizes ([#212](https://github.com/gronkanium/gronka/issues/212)) ([4daf4f4](https://github.com/gronkanium/gronka/commit/4daf4f4ae86ee6688c49259c00e89182ec3075cc))
* **cobalt:** picker and redirect files go through the ssrf guard ([#210](https://github.com/gronkanium/gronka/issues/210)) ([965ffdd](https://github.com/gronkanium/gronka/commit/965ffddb11cdb6ed98f2753ffb3cfa327b96d8e8))
* **webui:** number settings refuse booleans, blanks and null ([#210](https://github.com/gronkanium/gronka/issues/210)) ([965ffdd](https://github.com/gronkanium/gronka/commit/965ffddb11cdb6ed98f2753ffb3cfa327b96d8e8))

## [2026.10.28](https://github.com/gronkanium/gronka/compare/v4.10.0...v2026.10.28) (2026-10-28)


### Bug Fixes

* keep sanitized filenames at 255 chars and free of lone surrogates ([#200](https://github.com/gronkanium/gronka/issues/200)) ([c221628](https://github.com/gronkanium/gronka/commit/c2216284895e9d14f075020c060856cfc538bd24))
* **deps:** qs 6.17.0 (GHSA-6pq8-jhm2-2vcw) ([#200](https://github.com/gronkanium/gronka/issues/200)) ([c221628](https://github.com/gronkanium/gronka/commit/c2216284895e9d14f075020c060856cfc538bd24))
* **web:** ssrf-guard every outbound fetch, 400 for non-object json bodies, tolerate bad escapes in direct links ([#200](https://github.com/gronkanium/gronka/issues/200)) ([c221628](https://github.com/gronkanium/gronka/commit/c2216284895e9d14f075020c060856cfc538bd24))


### Dependencies

* **deps:** bump certifi from 2026.10.19 to 2026.10.23 in /docker ([#203](https://github.com/gronkanium/gronka/issues/203)) ([ce7b514](https://github.com/gronkanium/gronka/commit/ce7b51403a52128c39c697a39ca07119d6b068e2))
* **deps:** bump cloudflare/cloudflared from 2026.10.2 to 2026.10.3 ([#202](https://github.com/gronkanium/gronka/issues/202)) ([e9df03b](https://github.com/gronkanium/gronka/commit/e9df03bf0ad873a4f5265ab5be95092923dbe0e9))
* **deps:** bump pycparser from 3.11 to 3.12 in /docker ([#204](https://github.com/gronkanium/gronka/issues/204)) ([800e7c7](https://github.com/gronkanium/gronka/commit/800e7c7468f26b3fd9ee43e5762eaf44b4f644b4))
* **deps:** bump the security-updates group across 1 directory with 4 updates ([#201](https://github.com/gronkanium/gronka/issues/201)) ([3ac15cf](https://github.com/gronkanium/gronka/commit/3ac15cfa38b77e8523e66782b4853536dd637312))

## [4.10.0](https://github.com/gronkanium/gronka/compare/v4.9.0...v4.10.0) (2026-10-27)


### Features

* **download:** Tumblr photo, gif and reblog posts ([#196](https://github.com/gronkanium/gronka/issues/196)) ([7188ec1](https://github.com/gronkanium/gronka/commit/7188ec1b41e64d3e1c94b9af017e12b36e9ccaa1))


### Bug Fixes

* **download:** Pinterest share links, removed pins and HLS-only video pages ([#197](https://github.com/gronkanium/gronka/issues/197)) ([7eed022](https://github.com/gronkanium/gronka/commit/7eed022d4e11bad25ca2ad027ef416a86c4cc5c5))
* **download:** tell a just-published TikTok short link apart from a deleted one ([#198](https://github.com/gronkanium/gronka/issues/198)) ([6e256d1](https://github.com/gronkanium/gronka/commit/6e256d10d20a23df414ee18bb05e8ce2daecb6a0))

## [4.9.0](https://github.com/gronkanium/gronka/compare/v4.8.1...v4.9.0) (2026-10-27)


### Features

* **convert:** accept AVIF images ([f5d14a6](https://github.com/gronkanium/gronka/commit/f5d14a6db450ae89fcbb1bbabd024be4ff8c5c6d))
* **download:** add Bandcamp, Internet Archive, Gofile and Erome ([f5d14a6](https://github.com/gronkanium/gronka/commit/f5d14a6db450ae89fcbb1bbabd024be4ff8c5c6d))


### Bug Fixes

* **content:** record why every deleted or private post was judged gone ([f5d14a6](https://github.com/gronkanium/gronka/commit/f5d14a6db450ae89fcbb1bbabd024be4ff8c5c6d))
* **convert:** fetch every /convert and /optimize input through one path ([f5d14a6](https://github.com/gronkanium/gronka/commit/f5d14a6db450ae89fcbb1bbabd024be4ff8c5c6d))
* **download:** one current browser user agent for requests made without a login ([f5d14a6](https://github.com/gronkanium/gronka/commit/f5d14a6db450ae89fcbb1bbabd024be4ff8c5c6d))
* **download:** read Rule34Video through yt-dlp's generic player extractor ([fad93ce](https://github.com/gronkanium/gronka/commit/fad93cea007aac1092afc15eeecab45c78e93e96))
* **download:** read Snapchat spotlight links that name the creator ([f5d14a6](https://github.com/gronkanium/gronka/commit/f5d14a6db450ae89fcbb1bbabd024be4ff8c5c6d))
* **download:** retry a direct file download once after a stall or 502/503/504 ([fad93ce](https://github.com/gronkanium/gronka/commit/fad93cea007aac1092afc15eeecab45c78e93e96))
* **download:** send X the same browser identity as the session that logs it in ([f5d14a6](https://github.com/gronkanium/gronka/commit/f5d14a6db450ae89fcbb1bbabd024be4ff8c5c6d))
* **download:** stop calling Instagram highlights expired stories, keep the media-info failure ([f5d14a6](https://github.com/gronkanium/gronka/commit/f5d14a6db450ae89fcbb1bbabd024be4ff8c5c6d))
* **download:** tell a just-published X or TikTok post apart from a deleted one ([f5d14a6](https://github.com/gronkanium/gronka/commit/f5d14a6db450ae89fcbb1bbabd024be4ff8c5c6d))
* **download:** treat yt-dlp's 'no suitable extractor' as an unsupported link ([f5d14a6](https://github.com/gronkanium/gronka/commit/f5d14a6db450ae89fcbb1bbabd024be4ff8c5c6d))
* **download:** wait for a Medal clip that publishes seconds after its link is shared ([fad93ce](https://github.com/gronkanium/gronka/commit/fad93cea007aac1092afc15eeecab45c78e93e96))
* **errors:** one curated answer for timeouts and dead or forbidden file links ([f5d14a6](https://github.com/gronkanium/gronka/commit/f5d14a6db450ae89fcbb1bbabd024be4ff8c5c6d))

## [4.8.1](https://github.com/gronkanium/gronka/compare/v4.8.0...v4.8.1) (2026-10-26)


### Bug Fixes

* **deps:** move to Bun 1.4 for the Brotli decoder fix (CVE-2026-111497) ([#188](https://github.com/gronkanium/gronka/issues/188)) ([d4a1cda](https://github.com/gronkanium/gronka/commit/d4a1cda62ac812e5ce77df8915ca866b78eb4d8a))
* **deps:** run cobalt on Node 24.22.1 and patched Alpine packages ([#190](https://github.com/gronkanium/gronka/issues/190)) ([aad506e](https://github.com/gronkanium/gronka/commit/aad506eb596255815cfdfcc46a518beef3d89824))

## [4.8.0](https://github.com/gronkanium/gronka/compare/v4.7.0...v4.8.0) (2026-10-26)


### Features

* **bilibili:** own extractor on Bilibili's signed web API ([#185](https://github.com/gronkanium/gronka/issues/185)) ([2ba91ad](https://github.com/gronkanium/gronka/commit/2ba91adf9dba5240e1e1f2dc8da599f44b40d56c))
* **webui:** a nightly source check that downloads a public example per source ([#187](https://github.com/gronkanium/gronka/issues/187)) ([93b4530](https://github.com/gronkanium/gronka/commit/93b45302d703590f35e1376eb29d7dc2018e86da))


### Bug Fixes

* **deps:** update yt-dlp to 2026.10.21 ([#183](https://github.com/gronkanium/gronka/issues/183)) ([da47c7a](https://github.com/gronkanium/gronka/commit/da47c7a2e4d78957cf4fb89db931414b2446539f))
* **gallery:** send galleries over 25 files as a zip instead of refusing them ([#182](https://github.com/gronkanium/gronka/issues/182)) ([184e00c](https://github.com/gronkanium/gronka/commit/184e00cdbc1e1af0780c6e2c94192ae16e7a0949))
* **imgur:** download photo posts and albums instead of blaming their length ([#184](https://github.com/gronkanium/gronka/issues/184)) ([603be15](https://github.com/gronkanium/gronka/commit/603be15b906138427de602ddae75a6a81698a5ff))

## [4.7.0](https://github.com/gronkanium/gronka/compare/v4.6.0...v4.7.0) (2026-10-26)


### Features

* accept pawbsx.com links as X posts ([#180](https://github.com/gronkanium/gronka/issues/180)) ([678ebfb](https://github.com/gronkanium/gronka/commit/678ebfb0ad8459b26674b55c589dacc6725396ca))


### Bug Fixes

* **instagram:** fall back to the session when cobalt returns only a reel's cover image ([#179](https://github.com/gronkanium/gronka/issues/179)) ([c23e213](https://github.com/gronkanium/gronka/commit/c23e213447fb6e4028184e854370f0c585b53898))

## [4.6.0](https://github.com/gronkanium/gronka/compare/v4.5.0...v4.6.0) (2026-10-25)


### Features

* embed media replies and restore source downloads ([#175](https://github.com/gronkanium/gronka/issues/175)) ([4c13a9a](https://github.com/gronkanium/gronka/commit/4c13a9ab0f8cc72d1060d8e30966788e4e2244dd))
* **webui:** a Dead links tab for deleted or private posts, defects-only nav badge ([#178](https://github.com/gronkanium/gronka/issues/178)) ([2634240](https://github.com/gronkanium/gronka/commit/2634240eb970520e7a49922ecd8d153f6e1a27df))


### Bug Fixes

* **deps:** update AWS SDK packages to 3.1153.0 ([#170](https://github.com/gronkanium/gronka/issues/170)) ([335f0b0](https://github.com/gronkanium/gronka/commit/335f0b021da5e48d55807b71aeb35d01123e1124))
* **deps:** update charset-normalizer to 3.5.2 ([#173](https://github.com/gronkanium/gronka/issues/173)) ([57bb626](https://github.com/gronkanium/gronka/commit/57bb626a36a1cfb78a4fe936b290fc360fd76ae3))
* **deps:** update gallery-dl to 1.32.17 ([66d2266](https://github.com/gronkanium/gronka/commit/66d2266e1c15f9a51eb37fc67c1b732681191596))
* **deps:** update pycparser to 3.11 ([#171](https://github.com/gronkanium/gronka/issues/171)) ([72a0854](https://github.com/gronkanium/gronka/commit/72a08545238338dbf1428a09e3e24beccf93214d))
* plain file and link replies, dependency and containment fixes ([#177](https://github.com/gronkanium/gronka/issues/177)) ([7eddf08](https://github.com/gronkanium/gronka/commit/7eddf0873398ff8ed3fd7832e484008e058c63aa))
* preserve media previews and dashboard host configuration ([#176](https://github.com/gronkanium/gronka/issues/176)) ([c26eec3](https://github.com/gronkanium/gronka/commit/c26eec33b7aa865f7d8fd5ab7d249eb9d8b3b5e3))

## [4.5.0](https://github.com/gronkanium/gronka/compare/v4.4.0...v4.5.0) (2026-10-23)


### Features

* **docker:** fence bot and worker egress, then run with no capabilities ([88152d8](https://github.com/gronkanium/gronka/commit/88152d8332014ac8e6eaece49053e41376ae8a9b))


### Bug Fixes

* **bot:** host guard on the stats server, activity capped at 128 characters ([49f5c6e](https://github.com/gronkanium/gronka/commit/49f5c6e103551ef290505a09132277ed804a4819))
* **deps:** patch ip-address and update pending dependencies ([76fe8c6](https://github.com/gronkanium/gronka/commit/76fe8c6f5cf02eb755de7008fc2e75aaab397f6d))
* **deps:** pin follow-redirects 1.16.1 and cloudflared 2026.10.2 ([31b3f41](https://github.com/gronkanium/gronka/commit/31b3f41595a53e4dcde439e46ac5df8b43d54292))
* **download:** stop yt-dlp at twice the size limit on disk, cap timestamps at a day ([75bfe0c](https://github.com/gronkanium/gronka/commit/75bfe0c5ccced8bba7bce17569590cd4eaa83536))
* **jobs:** queue and notify in one statement so a job never runs twice ([8263cc5](https://github.com/gronkanium/gronka/commit/8263cc5f37f09ab1b26be5d13e82edb09e57ce11))
* preserve worker reply edits and download Tenor files directly ([711ac6a](https://github.com/gronkanium/gronka/commit/711ac6a8ad86bc4e9351144161552ca878dff0e1))
* **privacy:** drop the server id from the prefix reply failure log ([490a39d](https://github.com/gronkanium/gronka/commit/490a39de383aebe9598e49016d53521c23823514))
* **security:** mentions off by default, size cap for gallery-dl, validate convert links ([f5b44bd](https://github.com/gronkanium/gronka/commit/f5b44bd311be158a55ecac7608462f3223a6ad76))
* **security:** refuse webui and stats requests under an unknown host name ([20cac7a](https://github.com/gronkanium/gronka/commit/20cac7a471aa38ba5f36eb5fd665e4391bfda384))
* **security:** security pass and container containment ([8348661](https://github.com/gronkanium/gronka/commit/8348661ea7929e14c49162d7132acfbe469b66d1))
* **security:** send reddit and deviantart session cookies over https only ([1b902d9](https://github.com/gronkanium/gronka/commit/1b902d922f6e08d922b211d19290cc964cd29e44))
* **security:** turn off yt-dlp's generic extractor on every call ([a743bc3](https://github.com/gronkanium/gronka/commit/a743bc3630c8f83dafc069e0c2580be68e3f0336))
* **sources:** run a step saved twice in the download order once ([ddc4fc5](https://github.com/gronkanium/gronka/commit/ddc4fc51d312a6c7dd687fae722d8370f8365e03))
* **web:** rate limit IPv6 clients by /64, give audio stripping a timeout ([10b6130](https://github.com/gronkanium/gronka/commit/10b6130bd48897083e99b441ff1a7246d061482a))
* **ytdlp:** give yt-dlp a private copy of the cookie jar ([21b60d8](https://github.com/gronkanium/gronka/commit/21b60d80bc068bdc52af1263d4e1b9ccbf0b4322))

## [4.4.0](https://github.com/gronkanium/gronka/compare/v4.3.0...v4.4.0) (2026-10-19)


### Features

* **download:** native X engine after cobalt, with link-card photos ([#165](https://github.com/gronkanium/gronka/issues/165)) ([6caea6a](https://github.com/gronkanium/gronka/commit/6caea6a9f5a5f2a532489a9012a5124289f90b2d))
* **web:** save X videos, a saved toast, a centred page and a file card result ([#164](https://github.com/gronkanium/gronka/issues/164)) ([53c977f](https://github.com/gronkanium/gronka/commit/53c977f644667cbef5e363aabe3a669739e8aec4))


### Bug Fixes

* **web:** run the turnstile check on page load, not on submit ([#163](https://github.com/gronkanium/gronka/issues/163)) ([58fe23f](https://github.com/gronkanium/gronka/commit/58fe23f6b04238f36dfded40394c48ce281a8883))

## [4.3.0](https://github.com/gronkanium/gronka/compare/v4.2.1...v4.3.0) (2026-10-19)


### Features

* **sources:** configurable per-site download order, Facebook photos and one link intake ([#160](https://github.com/gronkanium/gronka/issues/160)) ([6fa3e1a](https://github.com/gronkanium/gronka/commit/6fa3e1afcf97ba6be7aaf66096ef4f43ef4ddd63))


### Bug Fixes

* **download:** Facebook share links, Google image links and .mpeg files ([#161](https://github.com/gronkanium/gronka/issues/161)) ([984d4a2](https://github.com/gronkanium/gronka/commit/984d4a2128ceee97254609e9b2e10947a8c7967a))
* **download:** own Medal extractor, refuse live streams up front, and route /convert links like /download ([#159](https://github.com/gronkanium/gronka/issues/159)) ([fe0911e](https://github.com/gronkanium/gronka/commit/fe0911e000619bd03060aaebf323d6989df7eac5))

## [4.2.1](https://github.com/gronkanium/gronka/compare/v4.2.0...v4.2.1) (2026-10-16)


### Bug Fixes

* **download:** retry TikTok through the vpn without the session cookies ([#157](https://github.com/gronkanium/gronka/issues/157)) ([35df348](https://github.com/gronkanium/gronka/commit/35df348bec089b419d79546346d79cb0062c5b46))

## [4.2.0](https://github.com/gronkanium/gronka/compare/v4.1.1...v4.2.0) (2026-10-16)


### Features

* **download:** support gubbyx.com embed mirror ([#154](https://github.com/gronkanium/gronka/issues/154)) ([aaebeef](https://github.com/gronkanium/gronka/commit/aaebeef34fbcb04518ac32f799a9eb0495073254))


### Bug Fixes

* **download:** retry TikTok videos its US CDN lost through the vpn, and fix a week of failures ([#156](https://github.com/gronkanium/gronka/issues/156)) ([da8691d](https://github.com/gronkanium/gronka/commit/da8691df1533ad20818392bc23c189a7a6d82efd))

## [4.1.1](https://github.com/gronkanium/gronka/compare/v4.1.0...v4.1.1) (2026-10-15)


### Bug Fixes

* **download:** resolve Pornhub shorties links to the video page ([#151](https://github.com/gronkanium/gronka/issues/151)) ([976bd1e](https://github.com/gronkanium/gronka/commit/976bd1e45d85d12649e9f0c636ea15296d06a1ec))
* **download:** say deleted or private when TikTok reports an unavailable post ([#152](https://github.com/gronkanium/gronka/issues/152)) ([538148e](https://github.com/gronkanium/gronka/commit/538148e838885042fb8639a931f7280c844dbe77))

## [4.1.0](https://github.com/gronkanium/gronka/compare/v4.0.0...v4.1.0) (2026-10-12)


### Features

* support tt.site and Jumpshare and share the web VPN ([#145](https://github.com/gronkanium/gronka/issues/145)) ([7bdfaff](https://github.com/gronkanium/gronka/commit/7bdfaffd7ff2716224c1b2036eb648af8428a58f))


### Bug Fixes

* recover TikTok photos, retry stalled R2 uploads, stop at gone Instagram posts ([#149](https://github.com/gronkanium/gronka/issues/149)) ([ca11dd8](https://github.com/gronkanium/gronka/commit/ca11dd89a365d91a98e134cb3218fbe10875a673))

## [4.0.0](https://github.com/gronkanium/gronka/compare/v3.4.0...v4.0.0) (2026-10-09)


### ⚠ BREAKING CHANGES

* **convert:** choose compatible formats for media files ([#143](https://github.com/gronkanium/gronka/issues/143))
* **convert:** convert without format opens a picker; the right-click command is now convert.

### Features

* **convert:** choose compatible formats for media files ([bcc6514](https://github.com/gronkanium/gronka/commit/bcc6514f366d8e8e2bb7f869e6fed88ad95a982c))
* **convert:** choose compatible formats for media files ([#143](https://github.com/gronkanium/gronka/issues/143)) ([b7baa59](https://github.com/gronkanium/gronka/commit/b7baa59c1cd532a0212f77091ac9777253072a91))


### Bug Fixes

* **deps:** update shell-quote to a patched version ([6d76764](https://github.com/gronkanium/gronka/commit/6d767648130e84906e407d1b903fcdc0a2eeabe3))
* recover avoidable media download and input failures ([d2cc2d3](https://github.com/gronkanium/gronka/commit/d2cc2d3b9b2e03dc275b543ee15d3dd2059bee35))
* recover media failures and patch shell-quote ([#142](https://github.com/gronkanium/gronka/issues/142)) ([b79df67](https://github.com/gronkanium/gronka/commit/b79df67258837c88ef353a7298c69a94705a22b1))

## [3.4.0](https://github.com/gronkanium/gronka/compare/v3.3.0...v3.4.0) (2026-10-06)


### Features

* **download:** accept 59 more embed-fixer mirror links ([#139](https://github.com/gronkanium/gronka/issues/139)) ([399733d](https://github.com/gronkanium/gronka/commit/399733dc782d5b9c4efbf01f6d57bc8d07c0b5c0))

## [3.3.0](https://github.com/gronkanium/gronka/compare/v3.2.0...v3.3.0) (2026-10-06)


### Features

* **download:** accept koutube.com YouTube mirror links ([dee1a3b](https://github.com/gronkanium/gronka/commit/dee1a3b3666882d1dc7dee239e69c7c6c3048f3d))
* **download:** DeviantArt mature posts and YouTube community post images ([3dfeb11](https://github.com/gronkanium/gronka/commit/3dfeb1146d4ad25c39f94750bb91e330d7059678))
* **download:** Mullvad proxy for geo-blocked sites, DeviantArt, community posts, Instagram private shares ([468a45e](https://github.com/gronkanium/gronka/commit/468a45e0d78deee69a10415c8e7ca23014fe4502))
* **download:** Pornhub, xHamster and RedTube through an optional Mullvad proxy ([9188082](https://github.com/gronkanium/gronka/commit/918808292249bbff54b3032c3a250756c6644cbe))


### Bug Fixes

* **deps:** override proxy-addr and source-map-js to patched versions ([ed59b67](https://github.com/gronkanium/gronka/commit/ed59b67277a931a6126aed00db0bcc1929e0920b))
* **download:** curate every extractor failure and say which site failed ([961eafa](https://github.com/gronkanium/gronka/commit/961eafa8c1c32db1a8de5ffc7f50e01d3b2062e2))
* **instagram:** read posts shared from private accounts ([f1453f5](https://github.com/gronkanium/gronka/commit/f1453f572b58dfb3345956feb18b73d48fd2f55f))

## [3.2.0](https://github.com/gronkanium/gronka/compare/v3.1.1...v3.2.0) (2026-10-05)


### Features

* **failures:** record the link, real cause and extractor trail of every failure ([#135](https://github.com/gronkanium/gronka/issues/135)) ([85f67c6](https://github.com/gronkanium/gronka/commit/85f67c6243b09cebf8c1456ef806ec1bd205d47c))
* **webui:** show failure link, cause, trail and options on Issues, group by cause ([#136](https://github.com/gronkanium/gronka/issues/136)) ([8282e55](https://github.com/gronkanium/gronka/commit/8282e556511f6c7d5119d621ded7162798ec1dec))


### Bug Fixes

* **download:** accept scheme-less links, resolve share.google, name youtube community posts ([#133](https://github.com/gronkanium/gronka/issues/133)) ([0148714](https://github.com/gronkanium/gronka/commit/0148714492531f0d31e356ee3610c81d474d00fc))
* **instagram:** download stories from user links and log the real status ([#132](https://github.com/gronkanium/gronka/issues/132)) ([b474bb9](https://github.com/gronkanium/gronka/commit/b474bb9b7e95656177caa30274a0c1f26cb70b68))
* recover failed Discord deliveries and stop uploads that cannot finish ([#131](https://github.com/gronkanium/gronka/issues/131)) ([cf917f8](https://github.com/gronkanium/gronka/commit/cf917f8c3ef30abe7a842bb0f84da68c1c802af8))

## [3.1.1](https://github.com/gronkanium/gronka/compare/v3.1.0...v3.1.1) (2026-10-03)


### Bug Fixes

* **convert:** drop the 30 second gif length limit ([#130](https://github.com/gronkanium/gronka/issues/130)) ([29f3140](https://github.com/gronkanium/gronka/commit/29f31406bd80fe31a19bf4ed4997f9a2845123c8))
* disable log compression so containers start with max-file 1 ([#128](https://github.com/gronkanium/gronka/issues/128)) ([597db41](https://github.com/gronkanium/gronka/commit/597db4167250d9c98787c78ef5f5dcdee8113aa7))

## [3.1.0](https://github.com/gronkanium/gronka/compare/v3.0.0...v3.1.0) (2026-10-03)


### Features

* **download:** add threads posts ([#121](https://github.com/gronkanium/gronka/issues/121)) ([d9e6b2b](https://github.com/gronkanium/gronka/commit/d9e6b2be84277b94a117ebc57362b6e7e7b3188e))


### Bug Fixes

* /convert on YouTube links, and failures that explain themselves ([#119](https://github.com/gronkanium/gronka/issues/119)) ([877f082](https://github.com/gronkanium/gronka/commit/877f082ca8675e0b6eabf1cfc341c6ee3291cdc8))
* finish the zero-retention pivot in counts and logs ([#120](https://github.com/gronkanium/gronka/issues/120)) ([0f2c3db](https://github.com/gronkanium/gronka/commit/0f2c3db6abb573828e7e323b08665363f7ae8833))
* purge pre-v3 rows on upgrade and cap container logs ([#118](https://github.com/gronkanium/gronka/issues/118)) ([00146fc](https://github.com/gronkanium/gronka/commit/00146fcf699a768c92b06edbfbcb05993f25a42c))

## [3.0.0](https://github.com/gronkanium/gronka/compare/v2.4.0...v3.0.0) (2026-10-02)


### ⚠ BREAKING CHANGES

* drop the message content intent; message commands work by mentioning the bot
* **web:** replace accounts with api keys kept only as a keyed hash
* store nothing about users, requests or media
* **convert:** the /convert quality option and GIF_QUALITY are removed. Every gif now uses floyd_steinberg dithering, 256 colors and rectangle diffing, which beat the old medium default on size and quality on real clips.
* **privacy:** keep only request counts and first/last use per user

### Features

* **convert:** replace the gif quality presets with one measured setting ([9325fbe](https://github.com/gronkanium/gronka/commit/9325fbe31d487c6c65f42b285ce81d7b44d9232e))
* drop the message content intent; message commands work by mentioning the bot ([768c039](https://github.com/gronkanium/gronka/commit/768c039a1cc84c88280d215d1e9186b6c097a3e5))
* **privacy:** keep only request counts and first/last use per user ([8ae43de](https://github.com/gronkanium/gronka/commit/8ae43de06527b2a2cb493d22b7be2cd602e30632))
* store nothing about users, requests or media ([a8a1c30](https://github.com/gronkanium/gronka/commit/a8a1c3069cef763017f6476ee5a0df153f77d354))
* **web:** cancel a download when the client goes away and answer with its real http status ([aacd18b](https://github.com/gronkanium/gronka/commit/aacd18b89dcffd7eb0e0567475c7590e8a502339))
* **web:** delete accounts unused for 90 days after signup or idle for 365 days ([5187dbf](https://github.com/gronkanium/gronka/commit/5187dbffb14c50ae0aa99939e743563cf2962795))
* **web:** read bluesky, instagram, tiktok, booru, pinterest and video-site posts ([816b8a9](https://github.com/gronkanium/gronka/commit/816b8a902d8ccc66cb9a37d2abe5ef52a7f8f779))
* **web:** read posts as json from reddit, x, bluesky, instagram, tiktok, booru, pinterest and video sites ([1bb2471](https://github.com/gronkanium/gronka/commit/1bb2471b5d33692a9b998551a45281ee237b1eab))
* **web:** read reddit and x posts as json at POST /v1/content ([aea1cd7](https://github.com/gronkanium/gronka/commit/aea1cd76633b4ba2a107cc7e513742163e9f5e33))
* **web:** read x posts from x's own api, replies capped at 20 and off by default ([6977d42](https://github.com/gronkanium/gronka/commit/6977d423bcff992b814fb00632ad311e5de24989))
* **web:** replace accounts with api keys kept only as a keyed hash ([e9d4f9d](https://github.com/gronkanium/gronka/commit/e9d4f9d02808ad1881bb0bba31ff1e0f025e2102))
* **web:** youtube transcripts on POST /v1/content with transcript: true or a language code ([dbd3e74](https://github.com/gronkanium/gronka/commit/dbd3e7484c52238708e2aa48e50ad3584fc2ee74))


### Bug Fixes

* **bot:** exit on uncaught exceptions and flush logs on shutdown ([6012804](https://github.com/gronkanium/gronka/commit/6012804765457d69de4bb6fce7e719d6574f6892))
* **bot:** stop a command when Discord expired the interaction before the defer ([c898f80](https://github.com/gronkanium/gronka/commit/c898f809fe50dfdc8bf6802cd510b36dba1f9785))
* **convert:** write cached gifs atomically and time out every ffmpeg run ([aafcfbf](https://github.com/gronkanium/gronka/commit/aafcfbf390847bf90af8de6920bbb2d7735fd514))
* **db:** honour POSTGRES_HOST, take test mode from NODE_ENV only, retry after a failed connect ([9ee72a9](https://github.com/gronkanium/gronka/commit/9ee72a9b0e340a3eaf868fb717a768fc09da2c12))
* **db:** serialize schema setup across processes and record applied migrations ([42916fd](https://github.com/gronkanium/gronka/commit/42916fdd311ffa7ad359694fa488c5f75771e489))
* **db:** surface database write failures instead of returning empty results ([0829fde](https://github.com/gronkanium/gronka/commit/0829fdeffe4d9ddf3c4dc7904ed97ea6b523e8bd))
* **db:** wait for the schema, not just the connection, before the first query ([94b73d1](https://github.com/gronkanium/gronka/commit/94b73d1b2467aecb9b11670486c8e54b4fbfd2b2))
* **docker:** pin watchtower, drop unused build tools, require the postgres password ([473e8ef](https://github.com/gronkanium/gronka/commit/473e8efc8f087d0abfd6929cfaddec39383f350a))
* **download:** cap scraped pages at 2 MB and stop the size probe from reading a whole file ([4d7bdb6](https://github.com/gronkanium/gronka/commit/4d7bdb6c10bc06bb773c525445a4e60e13be74c7))
* **download:** refuse keyless mega links from prefix commands instead of crashing on showModal ([d80824a](https://github.com/gronkanium/gronka/commit/d80824a62eec134eede5517011eee5fdfb920ef1))
* fail a request whose final reply never reached Discord, and stop deleting rows for R2 objects that were not deleted ([8e4fad8](https://github.com/gronkanium/gronka/commit/8e4fad84fe19c06a793eaef161a12f91f425c527))
* log stuck-operation and job hand-back failures instead of counting them as done ([d3f2f93](https://github.com/gronkanium/gronka/commit/d3f2f93d22b55cd914cec9443cd3d116f71d58a5))
* log why fallback lanes and passkey checks failed ([8a1cf9b](https://github.com/gronkanium/gronka/commit/8a1cf9b8e4cd8d22d2dcfed0bde3a9d8f3785679))
* **prefix:** accept format= for convert and list mp3/format in help ([b1ba453](https://github.com/gronkanium/gronka/commit/b1ba4533983dc9eee0c8443351fc0fb8dc39f985))
* **prefix:** record prefix commands as prefix instead of slash ([521f8c9](https://github.com/gronkanium/gronka/commit/521f8c9ceaaa7ad1b0ffe2cbe0ac2079437c47ba))
* **reddit:** download posts made to a user profile (/user/&lt;name&gt;/comments/...) ([9748b91](https://github.com/gronkanium/gronka/commit/9748b914d40d5b912531ab6e7667f8d6d174174f))
* send files as links where gronka lacks Attach Files instead of failing with Missing Permissions ([62d3343](https://github.com/gronkanium/gronka/commit/62d33430022ada84b8deca5c92e264b8d6dcbe11))
* **storage:** count local files beside GIF_STORAGE_PATH and throw instead of reporting an empty store ([e6a3600](https://github.com/gronkanium/gronka/commit/e6a36000b5eeb3dbf67ce35f918a41ba9c9ef328))
* **web:** check recovery codes and api keys with one keyed-hash lookup instead of argon2 ([777261b](https://github.com/gronkanium/gronka/commit/777261b6fb8bc1a2ad15245ecd836722f2e84ea6))
* **web:** require a same-origin request to log out, document CONTENT_GONE ([cd4417c](https://github.com/gronkanium/gronka/commit/cd4417c27a445fe55c7db10017efbf91d2450d83))
* **web:** reserve R2 bytes, fail closed on a failed listing, batch the sweep, index accounts; reuse one R2 client ([c04650b](https://github.com/gronkanium/gronka/commit/c04650bea475ea2788d90ebb1caf38395f57b604))
* **webui:** allow excluded log filters in saved views ([9e76457](https://github.com/gronkanium/gronka/commit/9e76457b7da47ce39b4c1e3b880405b8981b1b32))
* **webui:** draw requests chart areas from zero instead of stacked ([a1e97c7](https://github.com/gronkanium/gronka/commit/a1e97c74ab8bc27ca572e6161a713020cf110b2a))
* **webui:** drop stale responses, mark new issues, working copy buttons over http ([29b1b91](https://github.com/gronkanium/gronka/commit/29b1b91699e1b951c62f6f89783e17f2439239e2))
* **webui:** drop worker presence rows silent for five minutes ([7c81d81](https://github.com/gronkanium/gronka/commit/7c81d81d6fa7b1e4e709abb0da9407de114ac4bb))
* **webui:** keep userId as a filter on the requests page instead of opening the profile ([fadc1a2](https://github.com/gronkanium/gronka/commit/fadc1a28c889e90b54de5effe3b039726d7949e9))
* **webui:** load the overview's 7 days once and filter ranges in the browser ([2d32ec5](https://github.com/gronkanium/gronka/commit/2d32ec59bb123f9b8104dfe45984c5378f9d8182))
* **webui:** stale worker rows and stacked requests chart ([09b5d7d](https://github.com/gronkanium/gronka/commit/09b5d7d9eedcd1063dbf3ae78ac202291d193596))
* **webui:** stop rate limiting the bot's own operation updates ([edfa9f7](https://github.com/gronkanium/gronka/commit/edfa9f75a45325399a30c98a7182091a2aa9f150))
* **worker:** log background failures instead of swallowing them ([7ff687a](https://github.com/gronkanium/gronka/commit/7ff687a0a8c5c95853eb344d25047af1374f8925))


### Performance Improvements

* **db:** drop six redundant indexes and add partial ones for request lookups and the job table ([23ed916](https://github.com/gronkanium/gronka/commit/23ed916b0a84c07aff629bae75d480110056de44))
* **db:** one query each for expired R2 keys, stuck operations, request outcomes, 24h stats and metrics ([d5881dd](https://github.com/gronkanium/gronka/commit/d5881dd97e0885097cac339e35bd7f63de1eb2a6))
* **db:** rebuild operations in one query, narrow the session log scan, run log facets together ([3fe7b3d](https://github.com/gronkanium/gronka/commit/3fe7b3dd74db4bbb9dca8dbbf5d6a39da99852de))
* **download:** fetch and store gallery, manga and picker items four at a time instead of all at once or one by one ([2fbc837](https://github.com/gronkanium/gronka/commit/2fbc83781c3b4cc6a96e72d97e4a4433d0a1c4a1))
* **logs:** skip the live-log lookup with no viewers and stop at the newest matching line ([5862e69](https://github.com/gronkanium/gronka/commit/5862e69a3b1d2204e088f5ebb703859a49ebcd03))
* **web:** extend sessions at most hourly and prune rate-limit windows from the front ([bd79f7a](https://github.com/gronkanium/gronka/commit/bd79f7a4e5a43f10d7977020204c451f62ac2dc1))
* **webui:** count requests from one narrow query instead of rebuilding thousands ([c96302c](https://github.com/gronkanium/gronka/commit/c96302c45df660791017d4c016996ccc0cb29492))
* **webui:** issue trends and user counts come with the summary instead of one request per reason ([c83194b](https://github.com/gronkanium/gronka/commit/c83194b6eac0da65886bee986392be01b11f2995))
* **webui:** pause polling while the tab is hidden ([7dfa3fb](https://github.com/gronkanium/gronka/commit/7dfa3fb23e9462182d1147d2e692d490b0298858))

## [2.4.0](https://github.com/gronkanium/gronka/compare/v2.3.0...v2.4.0) (2026-10-01)


### Features

* **webui:** blobatar avatars for user ids ([e8b545b](https://github.com/gronkanium/gronka/commit/e8b545b40716f5d589e8026132a1de03107a5466))
* **webui:** edit upload lifetime tiers on a draggable chart ([867785e](https://github.com/gronkanium/gronka/commit/867785ec27673a2a00ebd5d234b8b2fff1c90d68))
* **webui:** end the tier chart at the max download size ([37d2b27](https://github.com/gronkanium/gronka/commit/37d2b27d1402ab9ad9fae9b1b3cac66e2c30e06d))
* **webui:** rework the users page into a scrolling list with a user preview ([7ff65cc](https://github.com/gronkanium/gronka/commit/7ff65cc6d588d228335ab2823fa1a431e66e14ee))
* **webui:** show sources as tiles with 7-day requests and success rate ([aa1a32a](https://github.com/gronkanium/gronka/commit/aa1a32a79973dd5b47f780d438af697fb1b1b490))


### Bug Fixes

* **webui:** scroll the issues list inside its pane instead of the whole page ([b3acece](https://github.com/gronkanium/gronka/commit/b3acece94f93f4b4d7a5ba215bcdf281d6dec386))

## [2.3.0](https://github.com/gronkanium/gronka/compare/v2.2.0...v2.3.0) (2026-09-30)


### Features

* **setup:** flags and SETUP_ env answers, --yes and --check --json ([c996c27](https://github.com/gronkanium/gronka/commit/c996c27ea7efe2e50ea568749bd530d95d201dd5))
* **webui:** redesign the dashboard with a logs explorer and trace view ([8e6c5ed](https://github.com/gronkanium/gronka/commit/8e6c5ede6b20f6359ffec97f4b0fe1703d1e250c))


### Bug Fixes

* **docker:** give gronka-web its own database so the bot stack starts anywhere ([8524a3b](https://github.com/gronkanium/gronka/commit/8524a3b562e12975a0e13164fc932d1af29aedf9))
* **docker:** stop entrypoint log lines starting with a literal -e ([a9d51ac](https://github.com/gronkanium/gronka/commit/a9d51ac5e8cac60be33c02b26147d8d47c56dcbd))

## [2.2.0](https://github.com/thedorekaczynski/gronka/compare/v2.1.0...v2.2.0) (2026-09-30)


### Features

* **webui:** serve Archivo and Gronka Mono so every device shows the same fonts ([2e64e6c](https://github.com/thedorekaczynski/gronka/commit/2e64e6c455126d8b0a4ebdce3232e40a1015b208))


### Bug Fixes

* **db:** make user, metrics, cached-link and upload upserts atomic ([fe597c3](https://github.com/thedorekaczynski/gronka/commit/fe597c3b3d8a8f2fa0a3d6f499ab1fbef5fd5132))
* **db:** un-expire re-processed links and close second-factor races ([d3d069f](https://github.com/thedorekaczynski/gronka/commit/d3d069f08e415f7675e0c8e5d37112cc3b058938))
* **web:** enable, disable and regenerate second-factor codes in one transaction ([506e8dc](https://github.com/thedorekaczynski/gronka/commit/506e8dc3737a04c70d035e655e42df9c5912e028))
* **webui:** change filters and tabs without a navigation, no input zoom or key hints on phones ([24d3a6d](https://github.com/thedorekaczynski/gronka/commit/24d3a6dfaf3ca82dbbfa8d92b40a2d2c842e578f))
* **webui:** stop mobile logs and issues jumping, guard stale log loads ([750ab00](https://github.com/thedorekaczynski/gronka/commit/750ab000d1de44890b8b595f9167caabc68ee174))

## [2.1.0](https://github.com/thedorekaczynski/gronka/compare/v2.0.1...v2.1.0) (2026-09-30)


### Features

* pause the media queue so workers drain before a deploy ([01107ff](https://github.com/thedorekaczynski/gronka/commit/01107ffaacbd8773596fefbbe2c0611969155dd8))
* report bot and worker health and the job queue to the webui ([6e79790](https://github.com/thedorekaczynski/gronka/commit/6e79790257209a4744579d1f1bffac286cdcc3ad))
* run media jobs in worker processes that survive crashes and deploys ([0d9780a](https://github.com/thedorekaczynski/gronka/commit/0d9780a2c6bd9af4331a6aed7c5646b564edd351))
* tag log lines with their request and push new lines to the webui ([de59c01](https://github.com/thedorekaczynski/gronka/commit/de59c0125a11e893c92941977f3e4a4bc81bc8c4))
* **webui:** group issues by cause, classify them from the recorded error, mute and resolve ([90d8422](https://github.com/thedorekaczynski/gronka/commit/90d8422c73e83f63af41c59dccf8f828efa1dc67))
* **webui:** redesign every page with flyout menus and saved views ([19e4c17](https://github.com/thedorekaczynski/gronka/commit/19e4c179931a3701e45e66338f08fea4df929f5e))
* **webui:** storage page, dependency and session health, queue pause control ([3616ae9](https://github.com/thedorekaczynski/gronka/commit/3616ae98feafd6c125ddc1b75c601f186cf5efd0))


### Bug Fixes

* hash natively and drop redundant download buffer copies ([52e26db](https://github.com/thedorekaczynski/gronka/commit/52e26db453bd3d20802b0f9532634bcc8e5cf6b3))
* keep the worker health file in its own job dir, not the shared temp dir ([cfa9c9d](https://github.com/thedorekaczynski/gronka/commit/cfa9c9d9b31049bc6bc64fd41177a7ac81d2c1c1))
* record early /convert and /optimize refusals as requests with tagged log lines ([387d37c](https://github.com/thedorekaczynski/gronka/commit/387d37c42dad05f41f9bcf511f589489258e1d07))
* say a job was interrupted by a restart instead of timed out ([4a91229](https://github.com/thedorekaczynski/gronka/commit/4a912296a90eef65c2f197a9fa14ef251a56631f))
* stream media to disk instead of holding whole files in memory ([f889c14](https://github.com/thedorekaczynski/gronka/commit/f889c147cfe7f024809f1f9c2302e1e87a84205d))
* time out ntfy posts after 5 s so an unreachable server cannot hold a job open ([d05fa0f](https://github.com/thedorekaczynski/gronka/commit/d05fa0fdb5f5e0a68d44e9d48118be7ac6817ec4))
* **webui:** build issue states without writing user-supplied property names ([e5d6c11](https://github.com/thedorekaczynski/gronka/commit/e5d6c11454caa33c46d52e2acd412098d0ed8dd7))
* **webui:** show each page's header actions, which the previous page's teardown was clearing ([d5e03d0](https://github.com/thedorekaczynski/gronka/commit/d5e03d0b9ae862c463850b5b2213535432651e34))
* write the worker health file at startup so a slow start never reads as unhealthy ([a1a63b3](https://github.com/thedorekaczynski/gronka/commit/a1a63b37bd37b96b6669dfcdfdabd53e9d29a8c7))

## [2.0.1](https://github.com/thedorekaczynski/gronka/compare/v2.0.0...v2.0.1) (2026-09-30)


### Bug Fixes

* **cobalt:** keep cobalt's filename on redirect downloads ([0de53b1](https://github.com/thedorekaczynski/gronka/commit/0de53b1b2e142796bb1378fcf288183431e0de8f))
* **database:** pass DATABASE_URL to postgres.js as the connection string ([92f5d55](https://github.com/thedorekaczynski/gronka/commit/92f5d55934c20e577d4659e044f69653abd11c0d))
* **download:** serve X gifs as gifs on the web and ask cobalt once per link ([8852566](https://github.com/thedorekaczynski/gronka/commit/8852566f5f49098d92f59f55f26091e3b5255e97))
* **validation:** block only 192.0.0.0/24, not every 192.0.x.x address ([d976175](https://github.com/thedorekaczynski/gronka/commit/d976175343b2efb97d3392e8b9795cd8df0794cd))
* **web:** apply start and end to downloads yt-dlp did not trim ([84dca1d](https://github.com/thedorekaczynski/gronka/commit/84dca1d35cb19338c05964f7c2c7ab28eae2c5f8))
* **web:** serve the untrimmed file when ffmpeg cannot trim it ([07c0613](https://github.com/thedorekaczynski/gronka/commit/07c061326a7204ea0deabec8bdc7475f71d613e4))

## [2.0.0](https://github.com/thedorekaczynski/gronka/compare/v1.2.0...v2.0.0) (2026-09-29)


### ⚠ BREAKING CHANGES

* the mounted cookie file is now ./ytdlp-cookies.txt. Rename tiktok-cookies.txt before upgrading, or docker mounts an empty directory in its place and yt-dlp runs without cookies.
* remove Basic Auth from dashboard and stats APIs

### Features

* remove Basic Auth from dashboard and stats APIs ([b3d3bba](https://github.com/thedorekaczynski/gronka/commit/b3d3bba1cb4d87617c5ffbf3a42b37254e92e3e1))
* remove download concurrency limits, raise the web rate limit to 50 per 10 minutes ([41a9b7f](https://github.com/thedorekaczynski/gronka/commit/41a9b7f51bcaccee00c96117e106b099248847b2))
* rename the yt-dlp cookie jar to ytdlp-cookies.txt ([b9c8be3](https://github.com/thedorekaczynski/gronka/commit/b9c8be3fa8fbb3d8b5334e08d77c24b5f42e6846))
* **soundcloud:** DRM-only tracks come from the artist's own YouTube upload, every SoundCloud mp3 gets its cover and tags ([775e455](https://github.com/thedorekaczynski/gronka/commit/775e455fcdf23708cf81a5664d573d4658330440))
* **web:** a landing page for every non-adult supported source (33), sitemap to 37 urls ([443ccac](https://github.com/thedorekaczynski/gronka/commit/443ccac296dc34e7a2175d61da9a415cb42297f9))
* **web:** add a hardened compose project for gronka-web, cobalt-web and cloudflared ([2575274](https://github.com/thedorekaczynski/gronka/commit/257527470968fe62e5d239c0f78fbd481330bb68))
* **web:** add a no-sound mode and drawn icons for every mode ([791d430](https://github.com/thedorekaczynski/gronka/commit/791d4304761e511a136185a03ba762a77a5a1e2c))
* **web:** add gronka-web server with direct, worker and r2 delivery lanes ([383f705](https://github.com/thedorekaczynski/gronka/commit/383f705f63e3ece9abc2ae336a1945f251f42599))
* **web:** add number-only accounts, sessions and api keys ([96732f8](https://github.com/thedorekaczynski/gronka/commit/96732f8761382678f7cd3d97b578b43a486b3eca))
* **web:** add per-platform pages, sitemap and robots for search ([e42ec29](https://github.com/thedorekaczynski/gronka/commit/e42ec29c11c9732cb92e5ac3bacdcc9d2434df23))
* **web:** add split=false and retryAfter on rate-limit and busy answers ([af97fa8](https://github.com/thedorekaczynski/gronka/commit/af97fa8e500ee8bccaeaf6915405586a4c31013f))
* **web:** add the download page, account page, terms and privacy ([47a9855](https://github.com/thedorekaczynski/gronka/commit/47a98553c809f1fca92d7bf53382d2a537785018))
* **web:** add the gronka-dl Worker that streams signed source links ([44f6d47](https://github.com/thedorekaczynski/gronka/commit/44f6d477eada6e3151bca50ab410a9d1e7b48130))
* **web:** add totp, recovery codes and passkey login ([e3ef26b](https://github.com/thedorekaczynski/gronka/commit/e3ef26be5b518d79e989fc5b95ef48842efb8862))
* **web:** ask for the 2fa code in a page dialog instead of a browser prompt ([3852f47](https://github.com/thedorekaczynski/gronka/commit/3852f47edd7462547e26faa09fd10eb424a3d123))
* **web:** checksum api keys, __Host- session cookie with idle timeout, lighter argon2id ([2f6b085](https://github.com/thedorekaczynski/gronka/commit/2f6b085a3a45a1207934572942d155cd6eea430a))
* **web:** cloudflare check in a popup, account numbers without dashes, no retype step, tighter page copy ([eedaf86](https://github.com/thedorekaczynski/gronka/commit/eedaf86853d70cb8e232971d011a77e36eb9d63f))
* **web:** drawn penguin flipbooks, idle activities and a supported sites list ([bf08a17](https://github.com/thedorekaczynski/gronka/commit/bf08a17454f909428b7d13774c79e4c79631bfc3))
* **web:** drop the time-based progress bar while the server works, show the spinner like cobalt ([2075a97](https://github.com/thedorekaczynski/gronka/commit/2075a97500d2f7b15cc2b3e53f22db681f7555f0))
* **web:** filing cabinet while working, a wave on page load, penguin frames sharp on retina Safari ([b3c1e70](https://github.com/thedorekaczynski/gronka/commit/b3c1e70e182f747448bada2ec813d0bb2dc6d32f))
* **web:** inked spinner while cloudflare checks the browser ([51965db](https://github.com/thedorekaczynski/gronka/commit/51965db7002a0ca96eee6862b3f98b6828d3d229))
* **web:** list every supported source under supported sites ([7bd9733](https://github.com/thedorekaczynski/gronka/commit/7bd97339f75c575b6342e06e2ea07da5ee2a8641))
* **web:** penguin covers his eyes for audio and his ears for no sound, and stops twitching on mode clicks ([d1d64be](https://github.com/thedorekaczynski/gronka/commit/d1d64bebdf8e100744485348135a11ee7ea9e5a1))
* **web:** penguin peeks over the paste box in real ink, api index at / and /v1, dl root sends visitors to the page ([df029bf](https://github.com/thedorekaczynski/gronka/commit/df029bf77d31db3e73b91ed9820a2589b1a7e773))
* **web:** penguin rests with his eyes open ([5082613](https://github.com/thedorekaczynski/gronka/commit/508261330ce8bf1fc7861fc30dd21dd4ef7559af))
* **web:** stream plain media links through the worker, copy cookies to tmpfs, log errors only ([5c37dd2](https://github.com/thedorekaczynski/gronka/commit/5c37dd26a90318ba764887a92ad24b0a813ddadd))
* **web:** version the api under /v1 ([6fd473f](https://github.com/thedorekaczynski/gronka/commit/6fd473f610e55dc5c487588082964f6dec6b0ad1))


### Bug Fixes

* **cobalt:** download instead of dropping tunnelled slides from a picker ([c5e8866](https://github.com/thedorekaczynski/gronka/commit/c5e88660e969b1c86f1071087b236cbd9319ae35))
* **cobalt:** strip the doubled scheme cobalt puts on Streamable links ([947912a](https://github.com/thedorekaczynski/gronka/commit/947912a74837e543a58b5f48eeab16a0cb86b867))
* **cobalt:** treat an empty tunnel download as a failure so yt-dlp takes over ([bde8d21](https://github.com/thedorekaczynski/gronka/commit/bde8d21a52869b8bc71a64daf26e1c53275ec7ea))
* **convert:** write the temp input as 0600 and never over an existing file ([01eb1f6](https://github.com/thedorekaczynski/gronka/commit/01eb1f692958a16cb9f3346518d39a5abfb7ff24))
* **download:** refuse links whose host resolves into a private network before any downloader runs ([a92ef94](https://github.com/thedorekaczynski/gronka/commit/a92ef94429f43faf395fa88d25736181912c00c3))
* **soundcloud:** write tagging temp files as 0600 and never over an existing file ([22c94f3](https://github.com/thedorekaczynski/gronka/commit/22c94f3ec6d6f750e3781621afa3be3eed19cf54))
* **sources:** curl-cffi + --impersonate chrome for Rumble and Pornhub, i.imgur.com stills go direct, drop Pixiv, rule34.xxx and Newgrounds ([0e95cbd](https://github.com/thedorekaczynski/gronka/commit/0e95cbd487daa2eddd6340a0741a9c3765345973))
* **sources:** drop Pornhub: it serves explicit videos only after in-browser age verification ([3a75e10](https://github.com/thedorekaczynski/gronka/commit/3a75e104c4a11d152eee0fbb554358f79b4185f9))
* **web:** drop the "that doesn't look like a link yet" hint ([bddaaf4](https://github.com/thedorekaczynski/gronka/commit/bddaaf4262698a70d409c11c56f52fac40c8d208))
* **web:** enforce key and passkey quotas atomically, cap the rate-limit map and web file size ([1d59823](https://github.com/thedorekaczynski/gronka/commit/1d5982324467fb48242de3f9d4f994f8eabd77e8))
* **web:** gronka logo links home on the home and per-site pages ([14f8c68](https://github.com/thedorekaczynski/gronka/commit/14f8c680f7b7f2ab7405b864fa647aeeb5caf693))
* **web:** keep the turnstile widget above the ink border so its click check passes ([f764b1f](https://github.com/thedorekaczynski/gronka/commit/f764b1f50be09cdd2a78823094a872be34d93d62))
* **web:** label a stream part with an unknown video codec as video, not audio ([7503690](https://github.com/thedorekaczynski/gronka/commit/75036902d41bd3583d4168cee9f7c4c3262c6133))
* **web:** limit key auth attempts, count limits per account, and require the second factor for rotate, delete and passkey changes ([4e4a0a5](https://github.com/thedorekaczynski/gronka/commit/4e4a0a5cc9b3d49f3cfb1089c78bdaf74bd76d09))
* **web:** paste button in solid ink like the selected mode ([bb96143](https://github.com/thedorekaczynski/gronka/commit/bb961436c2e6e83f951e4616e51ac74b0890c022))
* **web:** redact log messages without mangling the timestamp ([5d965aa](https://github.com/thedorekaczynski/gronka/commit/5d965aab9f14a1e869da54e290596ae011c4efd1))
* **web:** remove the line under the link box entirely ([a1b8ed7](https://github.com/thedorekaczynski/gronka/commit/a1b8ed76e8471047463c8ec9aac4146b07fd73a5))
* **web:** render turnstile in an always-rendered spot, never inside a closed dialog ([10d4f03](https://github.com/thedorekaczynski/gronka/commit/10d4f03b44e50fcdb6ba1d2a317770126a797b29))
* **web:** send no-transform so the edge injects no analytics beacon into the page ([b432207](https://github.com/thedorekaczynski/gronka/commit/b4322070714ff692005bfe50d795d64735da8ca6))
* **web:** send the page origin to turnstile, show its error code when the check fails ([770f646](https://github.com/thedorekaczynski/gronka/commit/770f64677ee63d26193faf93f2bb0666df52a723))
* **web:** turnstile works again: drop data-state on &lt;html&gt;, pre-solve inline like cobalt, ink the paste button ([7871c3b](https://github.com/thedorekaczynski/gronka/commit/7871c3b1b14a729a6d46eba0bce6cc1cc5a13141))
* **web:** warm libav with a plain fetch; cloudflare 503s a prefetch it hasn't cached ([98ff590](https://github.com/thedorekaczynski/gronka/commit/98ff590c0b93a324913ec6e58a530e821fbddcb8))
* **ytdlp:** say a DRM-protected track can't be downloaded instead of calling it private ([4e7197b](https://github.com/thedorekaczynski/gronka/commit/4e7197bd5bffa82f1e54c824ce81d987791718ea))
* **ytdlp:** show a curated message when a download comes back empty ([c459ede](https://github.com/thedorekaczynski/gronka/commit/c459edec9423b790ff0b645c11215557ef78399e))


### Performance Improvements

* **downloads:** YouTube anonymous first, SoundCloud DRM route without dead ends ([d98423a](https://github.com/thedorekaczynski/gronka/commit/d98423ada352f94a04c9b834c4db3f69072aa138))

## [1.2.0](https://github.com/thedorekaczynski/gronka/compare/v1.1.0...v1.2.0) (2026-09-25)


### Features

* add output formats to /convert and an mp3 option to /download ([0f667d8](https://github.com/thedorekaczynski/gronka/commit/0f667d87a2f117dbc54ec13795772250ca34f787))
* **download:** download mega.nz files and ask for the key when a link has none ([73c8659](https://github.com/thedorekaczynski/gronka/commit/73c8659e58b249896795be056a1c3623dc05c4ab))
* **download:** support giphy pages and more embed-fixer mirror domains ([da66fa7](https://github.com/thedorekaczynski/gronka/commit/da66fa7a748f5c5bfd9ff9c64b9f828fa5743513))
* rename the start_time and end_time options to start and end ([342176c](https://github.com/thedorekaczynski/gronka/commit/342176c3039ee3fc1e5f9f5d833f1efaeb7a8977))
* **webui:** add a login mode setting (everyone, new devices only, skip on lan) ([96193d1](https://github.com/thedorekaczynski/gronka/commit/96193d1aa05903528fe4c65450ddf25b48a67004))


### Bug Fixes

* **convert:** restrict ffmpeg inputs to media demuxers and local files ([2fba2ce](https://github.com/thedorekaczynski/gronka/commit/2fba2ce8590e89af988148a2986b3c33edcf99ab))
* **docker:** bind postgres and cobalt to localhost and run the app as non-root ([d43aa29](https://github.com/thedorekaczynski/gronka/commit/d43aa294ba011c438ff3fda6bc9358e3956b58d4))
* **instagram:** send the same browser identity as the session's owning browser ([63577bb](https://github.com/thedorekaczynski/gronka/commit/63577bb55879dad9864cb89ed6655fdb66a6206c))
* **webui:** require basic auth on the dashboard and api ([5e65864](https://github.com/thedorekaczynski/gronka/commit/5e65864f3aa3db2f41026f7c137c740382ec6c98))

## [1.1.0](https://github.com/thedorekaczynski/gronka/compare/v1.0.0...v1.1.0) (2026-09-20)


### Features

* **download:** add rule34video via yt-dlp ([7310317](https://github.com/thedorekaczynski/gronka/commit/73103171a32cc14ad5fb79f8f25e4a4d2c57fdbd))
* **download:** support Instagram stories and highlights, including /s/ share links ([0920114](https://github.com/thedorekaczynski/gronka/commit/0920114f9127e00dfe247e6eb8375fc7ec319de4))

## [1.0.0](https://github.com/thedorekaczynski/gronka/compare/v0.35.1...v1.0.0) (2026-09-19)


### Features

* **webui:** chart requests per hour over the last 24 hours ([da8ce32](https://github.com/thedorekaczynski/gronka/commit/da8ce32d0f3fbfca9c95ac63dde92c922aa31346))


### Bug Fixes

* **download:** fall back to the default youtube client for embed-disabled videos ([55ff1f8](https://github.com/thedorekaczynski/gronka/commit/55ff1f834464d9ca6d6db53712ec38c1056aaa3c))
* **download:** send the booru user agent for direct cdn.donmai.us links ([6e78a74](https://github.com/thedorekaczynski/gronka/commit/6e78a748ea9c0ab9ddaf16789c4a6fa7eb7ea5c9))
* **download:** try instagram's logged-out routes via cobalt before the session ([79d7143](https://github.com/thedorekaczynski/gronka/commit/79d7143f3db7b7f2d08f8a989949ba028c484574))
* **setup:** set file modes before writing secrets to .env and cookie files ([350ed8b](https://github.com/thedorekaczynski/gronka/commit/350ed8b283062e59145f7b2b28b07147623c31b0))
* **webui:** keep user leaderboard rows on one line ([df00b9e](https://github.com/thedorekaczynski/gronka/commit/df00b9e6a338bef86848890e2e347206139ab343))


### Miscellaneous Chores

* release 1.0.0 ([0a8019b](https://github.com/thedorekaczynski/gronka/commit/0a8019b2b94e275becf51e4e7e727b8694a64551))

## [0.35.1](https://github.com/thedorekaczynski/gronka/compare/v0.35.0...v0.35.1) (2026-09-16)


### Bug Fixes

* **commands:** take a pasted link out of the surrounding text ([0395e4a](https://github.com/thedorekaczynski/gronka/commit/0395e4a8f0de98f189313a313e57b5ce724ee8ca))
* **download:** stop the reddit cobalt fallback swallowing the disabled-source gate ([51acc27](https://github.com/thedorekaczynski/gronka/commit/51acc27ddfdcda67032636e36d67a2c82346e7c5))
* **operations:** fail restart-orphaned operations at boot, not 16 minutes later ([4298679](https://github.com/thedorekaczynski/gronka/commit/4298679186519a98e2b6e58ea9940ba08b585469))
* **reddit:** read post media from the json api instead of scraping the page ([90323cc](https://github.com/thedorekaczynski/gronka/commit/90323cc77fffe7c6363ce0746419047b29eabc2c))
* **reddit:** stop falling back to cobalt and yt-dlp when reddit says the post is gone ([9e7e401](https://github.com/thedorekaczynski/gronka/commit/9e7e4012151ea9eec3713974177a41dc2f1886a4))
* **setup:** create .env at 0600 instead of chmod-ing it afterwards ([7eaab32](https://github.com/thedorekaczynski/gronka/commit/7eaab32af1d8e9d9479c6f5071d09d076332feb8))
* **storage:** bound R2 uploads so a stalled route cannot hang an operation ([788e678](https://github.com/thedorekaczynski/gronka/commit/788e6781a2665d023907067942bc8ca438802a4b))
* **storage:** route /convert and /optimize on the real Discord attachment limit ([f4c8c58](https://github.com/thedorekaczynski/gronka/commit/f4c8c58d876ea94a74cfa2d82d97732f491b813f))
* **webui:** stop charting windows wider than retention keeps ([4f3375f](https://github.com/thedorekaczynski/gronka/commit/4f3375f4b4a4d10edf0bad205a93fb4d44be8d1f))
* **ytdlp:** give named yt-dlp failures a reason instead of the catch-all ([a8415ad](https://github.com/thedorekaczynski/gronka/commit/a8415add5da35196d9f53532c32c42ca55868492))
* **ytdlp:** name the actual site in the invalid-url error instead of YouTube ([e1ada12](https://github.com/thedorekaczynski/gronka/commit/e1ada12f83d4b769eeff887c1956d0dc3dce9f25))

## [0.35.0](https://github.com/thedorekaczynski/gronka/compare/v0.34.0...v0.35.0) (2026-09-14)


### ⚠ BREAKING CHANGES

* **privacy:** users.username and user_metrics.username are dropped, and the /api/requests username filter is now userId.

### Features

* **privacy:** add a retention job so nothing is kept indefinitely ([994253b](https://github.com/thedorekaczynski/gronka/commit/994253be94358bd42b2cc45fba97c02533bf2bf3))
* **privacy:** drop every retention window to 7 days ([fc788d6](https://github.com/thedorekaczynski/gronka/commit/fc788d6d8c4d5d95e1257707a406fcb5d81f5402))
* **privacy:** store Discord ids only, never usernames ([442b626](https://github.com/thedorekaczynski/gronka/commit/442b626e7fc38f64cf3dccf64ec71f3f24daf332))

## [0.34.0](https://github.com/thedorekaczynski/gronka/compare/v0.33.0...v0.34.0) (2026-09-14)


### Features

* **prefix:** answer a bare mention with a compact prompt ([d565538](https://github.com/thedorekaczynski/gronka/commit/d565538158212cfc9737c35ff6b4b8ad7d2ea0b1))


### Bug Fixes

* **info:** drop the redundant bot name from the embed title ([9d9147b](https://github.com/thedorekaczynski/gronka/commit/9d9147b50972e392d29107664138f2ee0b961f72))

## [0.33.0](https://github.com/thedorekaczynski/gronka/compare/v0.32.0...v0.33.0) (2026-09-14)


### Features

* **download:** add a Reddit image extractor ([8ffcb74](https://github.com/thedorekaczynski/gronka/commit/8ffcb740cf4ad4a4634c4f9d12f79808fffa1a4e))
* **download:** follow Reddit posts to their offsite media host ([cdc7fbc](https://github.com/thedorekaczynski/gronka/commit/cdc7fbc0ab151aed34873ba8ab685c3d139da78c))
* **download:** send every slide of a Reddit gallery ([49456c4](https://github.com/thedorekaczynski/gronka/commit/49456c474e75276c21ab0a1fd8b9a9626eb090e3))
* **reddit:** fetch the unsigned i.redd.it original per slide ([796d03e](https://github.com/thedorekaczynski/gronka/commit/796d03ef42b31f3d9a4efdf655339b011cf00506))
* **reddit:** resolve posts via the anonymous feed and support v.redd.it video ([ea0905b](https://github.com/thedorekaczynski/gronka/commit/ea0905b3cb00146fd131613b68b37e5b63e5644a))
* **setup:** accept any cookie paste format, not just Netscape ([4902eea](https://github.com/thedorekaczynski/gronka/commit/4902eeab06ba223628834b4f8e2d9c0c3bb394cf))
* **setup:** add a first-run setup wizard and install doctor ([731a121](https://github.com/thedorekaczynski/gronka/commit/731a1219736751dac7a2968835410136f852a890))


### Bug Fixes

* **cobalt:** sniff media type when the tunnel sends no content-type ([1810025](https://github.com/thedorekaczynski/gronka/commit/1810025abb1a8f9ffa9dc693e3dade981e63ba6e))
* **commands:** mark operations failed when a command returns without a result ([57af8c0](https://github.com/thedorekaczynski/gronka/commit/57af8c0b21cec41d81179b283d2a8365b2da9f43))
* **download:** align Cobalt filenames with media type ([d9dc1f9](https://github.com/thedorekaczynski/gronka/commit/d9dc1f9f55c14d2100fc217960b62f29a7c5667a))
* **download:** apply attachment limits per file ([8acc9a5](https://github.com/thedorekaczynski/gronka/commit/8acc9a50a025c93c3e0e9c030059900c4489d761))
* **download:** honor Discord attachment limits ([f50d7a8](https://github.com/thedorekaczynski/gronka/commit/f50d7a8672dd52c7ab49fd276d296070e4c1790d))
* **download:** honor interaction attachment limits ([3053242](https://github.com/thedorekaczynski/gronka/commit/305324271b1272ee33c93ac16089596c209705db))
* **download:** improve manga picker archive UX ([f57b6cb](https://github.com/thedorekaczynski/gronka/commit/f57b6cb54430007e0feb941f37de20f18171d8e0))
* **download:** re-check the disabled-source gate after a Reddit hand-off ([0be36cb](https://github.com/thedorekaczynski/gronka/commit/0be36cb90974420fe06f3ba0a5f6994aaa092f07))
* **instagram:** detect an expired session from the login redirect ([8448022](https://github.com/thedorekaczynski/gronka/commit/844802214ff48f34f38786f15d1a0c2bbaf2fdb4))
* **instagram:** send the web client's full header set ([0094ae1](https://github.com/thedorekaczynski/gronka/commit/0094ae1100d2d0637755c59334cef0857deb5239))
* **r2:** mark processed_urls expired by key before dropping the tracking rows ([8b8a747](https://github.com/thedorekaczynski/gronka/commit/8b8a747aa9c2a1bf311e65417c75d7dea4a049fb))
* **reddit:** read the server-rendered page variant too ([08b5175](https://github.com/thedorekaczynski/gronka/commit/08b5175eb49e44366ee3f770e2bd6a9829aab5b8))
* **reddit:** require a signed variant and anchor ordering to og:image ([2e9b794](https://github.com/thedorekaczynski/gronka/commit/2e9b794c8fd3de56d887287c0579cf8da39e87a4))
* **reddit:** stop handing on corrupted and pathless offsite urls ([421f82d](https://github.com/thedorekaczynski/gronka/commit/421f82da0f1b300fec44d396e0525313a9968324))

## [0.32.0](https://github.com/thedorekaczynski/gronka/compare/v0.31.0...v0.32.0) (2026-09-10)


### Features

* **download:** accept direct media links and more embed-fixer mirrors ([f62f019](https://github.com/thedorekaczynski/gronka/commit/f62f01925cf74ff50c3ee1c54beecd5828c0411f))
* **download:** add gallery-dl gallery support ([ba6279f](https://github.com/thedorekaczynski/gronka/commit/ba6279fa4bfa5cbf3dc2f3de5ff4871281172828))
* **download:** add interactive manga downloads ([507c970](https://github.com/thedorekaczynski/gronka/commit/507c970897dc804b5ba6ab41cf2dce4c4f7cf873))
* **download:** add nhentai gallery flow ([92c4de3](https://github.com/thedorekaczynski/gronka/commit/92c4de36fd10475688a93fbb46a0fb08e82db99b))
* **download:** bundle large manga selections ([34e49da](https://github.com/thedorekaczynski/gronka/commit/34e49dac0d234f419bdb4f8d67f121920cd48a71))


### Bug Fixes

* **booru:** derive e621 media URL from md5 when the API omits it ([5a37141](https://github.com/thedorekaczynski/gronka/commit/5a37141bd755f689a794ce9e6b44fd67993e18d4))
* **download:** bypass cache for manga selections ([8ddc5e2](https://github.com/thedorekaczynski/gronka/commit/8ddc5e289faa90beb1dc0232c4d3b2a3d1e7d514))
* **download:** expire R2 manga archives ([671a9a1](https://github.com/thedorekaczynski/gronka/commit/671a9a197f55a871758ec399a99a5506d063b896))
* **download:** handle Instagram share links correctly ([d975935](https://github.com/thedorekaczynski/gronka/commit/d97593545064ea8bfa161a4e6b9d6c2201c9a1bc))
* **download:** preserve nhentai source URLs ([0c43482](https://github.com/thedorekaczynski/gronka/commit/0c43482f9c84a3fe9180441dc7b939ef7b1759a6))
* **download:** stop archive fallthrough ([b94835b](https://github.com/thedorekaczynski/gronka/commit/b94835b03e62818011ad2e990a9ec75446a85543))
* **security:** resolve CodeQL findings ([367714b](https://github.com/thedorekaczynski/gronka/commit/367714b7aa17f6a76d5dcee13ba3c00866c46ac0))

## [0.31.0](https://github.com/thedorekaczynski/gronka/compare/v0.30.0...v0.31.0) (2026-08-28)


### Features

* **download:** add Klipy GIF and sticker support ([0b2d4e3](https://github.com/thedorekaczynski/gronka/commit/0b2d4e35222fe5718c70f257125f7ff7e441d0c9))
* **download:** add Medal and Tenor as yt-dlp sources ([f1c4a0e](https://github.com/thedorekaczynski/gronka/commit/f1c4a0ebfbf269bf6ed30add5a134b81be9b6320))
* **webui:** remove Discord portal install stats ([f6515da](https://github.com/thedorekaczynski/gronka/commit/f6515daa6697f583821177e6c7d6d1f226cf509f))


### Bug Fixes

* **download:** restore youtube downloads via web_embedded client ([159c576](https://github.com/thedorekaczynski/gronka/commit/159c57685b8967c33e4473ee98daa4e64a4f95da))
* **prefix:** stop logging unreplyable channels as unhandled errors ([7f95c25](https://github.com/thedorekaczynski/gronka/commit/7f95c25d2b701782d10106f00d5a8f499d9113ac))
* **webui:** remove unused stats note styles ([157150c](https://github.com/thedorekaczynski/gronka/commit/157150c35e6fa31091a0951c89142e9ea710257c))

## [0.30.0](https://github.com/thedorekaczynski/gronka/compare/v0.29.0...v0.30.0) (2026-08-14)


### Features

* **download:** add niconico support via yt-dlp ([bb9d7f6](https://github.com/thedorekaczynski/gronka/commit/bb9d7f6a8a896275afbb914cc56b5dacd1fd9955))


### Bug Fixes

* **download:** download instagram photo and carousel posts ([f49d553](https://github.com/thedorekaczynski/gronka/commit/f49d5532b9833db8f984911d7b8676a1819dc88f))
* **download:** report instagram photo posts as having no video ([8014be4](https://github.com/thedorekaczynski/gronka/commit/8014be4505a55c854ab4ad6ac888637f13876233))

## [0.29.0](https://github.com/thedorekaczynski/gronka/compare/v0.28.0...v0.29.0) (2026-08-09)


### Features

* **config:** make the support server and CDN host configurable ([259fc14](https://github.com/thedorekaczynski/gronka/commit/259fc1408fb2693ce0fd12523ec79d272b6e316e))
* **download:** add a Pinterest extractor for pins and pin.it links ([a5c2ecd](https://github.com/thedorekaczynski/gronka/commit/a5c2ecdc5dca8bad6bfa9bddb0a595682fdb9db3))


### Bug Fixes

* **download:** route gifs by magic bytes, not a lying content-type ([bb455e0](https://github.com/thedorekaczynski/gronka/commit/bb455e01fa2940bc77029896cb31375bef79ba62))
* **scripts:** stop maintainer scripts assuming the upstream instance ([501d790](https://github.com/thedorekaczynski/gronka/commit/501d790c07b9c57183c6abebf70e2a6a94c796ca))
* update the Discord invite link to the current server ([b241cf8](https://github.com/thedorekaczynski/gronka/commit/b241cf81bc3f5de9c72804c07fb854872d1efb73))

## [0.28.0](https://github.com/thedorekaczynski/gronka/compare/v0.27.0...v0.28.0) (2026-08-03)


### ⚠ BREAKING CHANGES

* the /stats slash command is removed; use /info.

### Features

* merge /stats into /info and drop the /stats command ([ebbeb34](https://github.com/thedorekaczynski/gronka/commit/ebbeb3482a1c8bb8b3c026587f84b04c7801a710))
* **webui:** rebuild the alerts page around failure causes ([0c05c89](https://github.com/thedorekaczynski/gronka/commit/0c05c89d7907528ad8dfc0684234e6ebc8b14f83))


### Bug Fixes

* **compose:** make app depend on cobalt ([484ddc7](https://github.com/thedorekaczynski/gronka/commit/484ddc798a969dbc729eda8ff99c4d163aa5ad91))
* **convert:** record the failure reason on convert alerts ([e49a9e3](https://github.com/thedorekaczynski/gronka/commit/e49a9e3e161be6147fe8bdf7ca51f88f982f592c))
* **convert:** repair reserved colorspace tags ffmpeg 7 rejects ([a219202](https://github.com/thedorekaczynski/gronka/commit/a2192021f167e4fb377838ec677e27e55b88726a))
* **docker:** register application commands on container startup ([e91cd03](https://github.com/thedorekaczynski/gronka/commit/e91cd03f9cfd5ef5bf5632dff492c8ced227bc11))
* **download:** bound the per-carousel download fan-out ([acb902a](https://github.com/thedorekaczynski/gronka/commit/acb902a790f33d95ba83ff5b4e1f442a7e25dd18))
* raise the stuck-operation threshold past Discord's token lifetime ([de7b8c6](https://github.com/thedorekaczynski/gronka/commit/de7b8c6098afe7517a6530bf896b42b8f9d6a069))
* report one user count in /info and the webui ([25acb66](https://github.com/thedorekaczynski/gronka/commit/25acb66dc0f724964d9293413cf689cae79349d9))
* **ytdlp:** stop the 1080p cap rejecting every portrait video ([734f10b](https://github.com/thedorekaczynski/gronka/commit/734f10bffdfa182b9848f23bcff2f3dd20a7f997))

## [0.27.0](https://github.com/thedorekaczynski/gronka/compare/v0.26.0...v0.27.0) (2026-07-26)


### ⚠ BREAKING CHANGES

* development and deployment now require Bun 1.3+ instead of Node 24. Contributors must run "bun install" and commit bun.lock.

### Features

* port gronka from node to bun ([#57](https://github.com/thedorekaczynski/gronka/issues/57)) ([7df18e8](https://github.com/thedorekaczynski/gronka/commit/7df18e82d0ceeaef6e87d13849517a8cd1502849))


### Bug Fixes

* **presence:** restore the saved custom status on restart ([e804e2d](https://github.com/thedorekaczynski/gronka/commit/e804e2d802aac2c7a0248ad33839467174d27bee))

## [0.26.0](https://github.com/thedorekaczynski/gronka/compare/v0.25.0...v0.26.0) (2026-07-25)


### Features

* **download:** support Xiaohongshu / RedNote links ([44c5f21](https://github.com/thedorekaczynski/gronka/commit/44c5f21d16091e83407af48107f346bca94f161a))


### Bug Fixes

* **download:** deliver carousels larger than Discord's attachment limit ([5d49dd5](https://github.com/thedorekaczynski/gronka/commit/5d49dd5e75a0cd9cbe08d541b14b870bd5603a6b))
* **download:** describe image-only posts accurately ([9fe227e](https://github.com/thedorekaczynski/gronka/commit/9fe227e2c798551b9da6bdbc21408a9e42068fc5))
* **download:** report oversized files as too large, not unavailable ([06359b1](https://github.com/thedorekaczynski/gronka/commit/06359b15dc5d2f7abc8346cf7ea45248bac3f000))

## [0.25.0](https://github.com/thedorekaczynski/gronka/compare/v0.24.1...v0.25.0) (2026-07-25)


### Features

* **download:** support yande.re and konachan booru posts ([78d6d6d](https://github.com/thedorekaczynski/gronka/commit/78d6d6d99b8b87145aa860318fc2e329081a49cf))


### Bug Fixes

* **download:** stop rejecting media whose duration yt-dlp can't read ([249a8f0](https://github.com/thedorekaczynski/gronka/commit/249a8f07e17c123c28259c7e59e7e21194abbcd7))
* **security:** close SSRF holes in the user-supplied URL fetch path ([03c2b01](https://github.com/thedorekaczynski/gronka/commit/03c2b01d4e90c2d352c7b2e678fac4385bb2c0ea))

## [0.24.1](https://github.com/thedorekaczynski/gronka/compare/v0.24.0...v0.24.1) (2026-07-21)


### Bug Fixes

* **db:** run additive column migrations before index creation ([f9d041a](https://github.com/thedorekaczynski/gronka/commit/f9d041a75c7eb07fd2f53f3e651856cc1dcd0dbf))
* **scripts:** set FORCE_PRODUCTION_MODE via cross-env, not in-script ([ba9625a](https://github.com/thedorekaczynski/gronka/commit/ba9625a227b19ecf2bda24e0d4a5eed33c4df8b4))
* **storage:** stop showing/serving R2 uploads after they've expired ([1fc9b13](https://github.com/thedorekaczynski/gronka/commit/1fc9b13f311f764cddb71e8bc494b4bcb816242a))

## [0.24.0](https://github.com/thedorekaczynski/gronka/compare/v0.23.0...v0.24.0) (2026-07-21)


### Features

* **webui:** add install, activation, and throughput stats to the dashboard ([cb93970](https://github.com/thedorekaczynski/gronka/commit/cb93970028552c4dd25965da9314809f3063641a))

## [0.23.0](https://github.com/thedorekaczynski/gronka/compare/v0.22.0...v0.23.0) (2026-07-18)


### Features

* **download:** add danbooru and e621 booru support ([#42](https://github.com/thedorekaczynski/gronka/issues/42)) ([4d79b00](https://github.com/thedorekaczynski/gronka/commit/4d79b00a39d1bc2fc14a0d794d7fb6048b8c0dfe))
* **download:** add hentaigifz.com support ([#38](https://github.com/thedorekaczynski/gronka/issues/38)) ([e298359](https://github.com/thedorekaczynski/gronka/commit/e29835956f336fb0556e5560047f523a54868436))
* **download:** add imgur, kick, coub, rumble, and more yt-dlp sites ([1278ba2](https://github.com/thedorekaczynski/gronka/commit/1278ba276c24f81aa659467a83424c53cb4ec51c))
* **download:** retry any failed Cobalt download via yt-dlp ([462c0ce](https://github.com/thedorekaczynski/gronka/commit/462c0cea4d4b4b2bb48c3f18e0708fbcb6b372db))
* **download:** support redgifs via yt-dlp ([#39](https://github.com/thedorekaczynski/gronka/issues/39)) ([edc9817](https://github.com/thedorekaczynski/gronka/commit/edc9817e6fb3531444cfd4e694a33abb351fc2d8))
* **webui:** add a Sources tab to turn download services on/off ([#43](https://github.com/thedorekaczynski/gronka/issues/43)) ([7ac26c5](https://github.com/thedorekaczynski/gronka/commit/7ac26c5b9817cef04e282f7d0861040fe07643a3))
* **webui:** move source toggles to a dedicated Sources page ([#44](https://github.com/thedorekaczynski/gronka/issues/44)) ([08996d3](https://github.com/thedorekaczynski/gronka/commit/08996d3ea0ed512869621e72ae39c1aa1a2efaf4))


### Bug Fixes

* **convert:** cap concurrent encodes and clamp default GIF size ([9e6c8fa](https://github.com/thedorekaczynski/gronka/commit/9e6c8fa43ffa064fcef4f41520adf82f1dec65da))
* **download:** drop Pinterest as a supported source ([2ee7753](https://github.com/thedorekaczynski/gronka/commit/2ee7753ac8c90c8f2e9bb578dd44eb1065faee31))

## [0.22.0](https://github.com/thedorekaczynski/gronka/compare/v0.21.0...v0.22.0) (2026-07-09)


### Features

* add data-deletion request template and script ([6368f96](https://github.com/thedorekaczynski/gronka/commit/6368f96d8fdc411ca0401339597c078c276bf538))
* **convert:** route animated WebP to GIF via ImageMagick ([010a928](https://github.com/thedorekaczynski/gronka/commit/010a92899cde1a71c2aa1c59389d4ca9761b10f2))
* **download:** add pinterest, twitch clips, and more cobalt services ([3997faa](https://github.com/thedorekaczynski/gronka/commit/3997faa96b3f803794ff0fc26ae4a08f5c7618e7))


### Bug Fixes

* **convert:** time out ffprobe and ffmpeg so malformed inputs fail fast ([b9a4225](https://github.com/thedorekaczynski/gronka/commit/b9a4225fa1846eecf389edc5a4536cf7d6352cbd))
* correct slash command descriptions ([3979425](https://github.com/thedorekaczynski/gronka/commit/397942578dd81d47c794cee5f1103361d397d561))
* **webui:** wrap long request values instead of overflowing the row ([f0676b4](https://github.com/thedorekaczynski/gronka/commit/f0676b4b1d603ce897cc8261c159e91d1a591951))

## [0.21.0](https://github.com/thedorekaczynski/gronka/compare/v0.20.0...v0.21.0) (2026-07-08)


### Features

* size-first download limits + live-editable max size ([#35](https://github.com/thedorekaczynski/gronka/issues/35)) ([d4b6fb4](https://github.com/thedorekaczynski/gronka/commit/d4b6fb426f579eb399f9695192638e7ee82c5237))

## [0.20.0](https://github.com/thedorekaczynski/gronka/compare/v0.19.0...v0.20.0) (2026-07-08)


### Features

* size-tiered R2 retention with soft storage guard ([#30](https://github.com/thedorekaczynski/gronka/issues/30)) ([0fc4fb5](https://github.com/thedorekaczynski/gronka/commit/0fc4fb573c9b40f34536ecc5db5eea578e80fdaf))
* **webui:** tabbed settings page with structured R2 tier editor ([4b77908](https://github.com/thedorekaczynski/gronka/commit/4b7790882bfedc0ef4d806140fd6a25d07147971))


### Bug Fixes

* **webui:** align settings page mobile layout with the shell breakpoint ([f7efe25](https://github.com/thedorekaczynski/gronka/commit/f7efe25cc9ca0e2e64c85b88adbab56eafc8e7e9))

## [0.19.0](https://github.com/thedorekaczynski/gronka/compare/v0.18.0...v0.19.0) (2026-07-07)


### Features

* add prefix commands with per-guild prefix, mention support, and help embed ([8efe96b](https://github.com/thedorekaczynski/gronka/commit/8efe96b177b757585d8ade18cb5705eabe739267))
* add prefix commands with per-guild prefix, mention support, and help embed ([518eb94](https://github.com/thedorekaczynski/gronka/commit/518eb94cf450f158f1f1988375698ad15acff7da))
* serve media from cdn.gronka.dev and stop trusting p1x.dev hostnames ([2c84b6c](https://github.com/thedorekaczynski/gronka/commit/2c84b6c4be00c83b1076179bdd3f97649a56d8ae))


### Bug Fixes

* expose client on the message adapter and default the prefix to ^g ([6928715](https://github.com/thedorekaczynski/gronka/commit/6928715cd33b9468c49e6d1064da6bfd6e3c4847))
* resolve codeql alerts for password hashing and test-code taint ([158b9b3](https://github.com/thedorekaczynski/gronka/commit/158b9b3efb9a2cb67103b3a6ace0c89f56111364))

## [0.18.0](https://github.com/thedorekaczynski/gronka/compare/v0.17.0...v0.18.0) (2026-07-07)


### Features

* accept timestamps (mm:ss / hh:mm:ss) in start_time and end_time options ([6b33963](https://github.com/thedorekaczynski/gronka/commit/6b33963f338ba2c9dbcd2b9ce1067d87b8eeec5c))
* add twitter delivery policy, admin upload ttl, and more settings ([193f8ec](https://github.com/thedorekaczynski/gronka/commit/193f8ec4fc46bf3beee9e20ad6bb3846e5422016))

## [0.17.0](https://github.com/thedorekaczynski/gronka/compare/v0.16.0...v0.17.0) (2026-07-06)


### Features

* add duration cap, admin list, and more to webui settings ([7ce1da1](https://github.com/thedorekaczynski/gronka/commit/7ce1da11c935af9877fd70149b3841cd4b0d63d8))
* reply with direct twitter media url when video exceeds download limits ([096c0ca](https://github.com/thedorekaczynski/gronka/commit/096c0ca54e4bd01641346c49890ec3191557c310))

## [0.16.0] - 2026-07-06

### Added

- yt-dlp cookies support + TikTok yt-dlp fallback for age-restricted posts (`9852649`)
- Download support for cunnyx.com, and the embed-fixer whitelist expanded to all known
  FxEmbed/vxtwitter mirror domains (`14505c0`, `c931140`)
- YouTube duration cap raised to 5 minutes; duration errors are now dynamic and point at the
  trim options (`06aa016`)
- User ban/moderation system (`dbfa17c`)
- webui: bot presence control on the Bot Settings page, including display of the bot's
  current presence (`d0c7163`, `b2ef3b1`)
- webui: alert components + per-user R2 stats endpoints (`c33c593`)
- webui: attachment upload links shown on Requests, with tightened Requests filters (`4d876db`)
- webui: SQL-backed request search, monitoring insights, and ntfy settings (`aecb3d7`)

### Changed

- webui real-time updates migrated from WebSocket to SSE (`242de99`); follow-ups: SSE
  heartbeats no longer trip the stale-connection check (`b18e15c`), benign SSE disconnects
  no longer logged as errors (`c71a953`)
- webui: Operations/OperationsDebug merged into a single Requests page (`75a2390`); alerts,
  logs, and moderation pages overhauled (`92e285d`); logs filter bar rebuilt into a unified
  toolbar (`b715fbc`)
- webui: app-shell UX upgrade — live connection status, persisted sidebar state, a11y
  improvements (`6c41466`)
- webui: delete confirmations removed on the moderation page (`f9fdf41`)
- Docker base image bumped to `node:24-slim`; `commit-msg` hook now strips AI attribution
  trailers (`e8a01ac`)
- `prettier-plugin-svelte` added and `.svelte` files reformatted (`ef6c5d4`); all of
  `src/public` gitignored (`faae553`); dotenv's promotional tip banner silenced (`74abc04`)
- Operational deploy-status notes dropped from this changelog (`074667c`)

### Removed

- webui monitoring page and its orphaned metrics endpoints (`b7d3181`), other dead webui
  endpoints and an orphaned route (`033d3a5`), and the unread system-metrics subsystem
  (`445e9ca`, `d8cac59`)

### Fixed

- Raw Postgres NOTICE objects no longer dumped to the console on startup (`b772422`)
- webui shows full log message text instead of a 2-line clamp (`3aa7474`)
- webui: reconstructed operations now flag missing step detail; reconstruction was running
  unawaited (`0458b7f`)
- `/download` operations now persist their source URL (`8aafe01`)
- yt-dlp: generic failures retried once; duration errors point at the trim options (`a5d14ea`)
- webui build: vite `outDir` emptied on build, broken favicon path fixed (`1dd2bb8`)
- webui-server no longer requires `DISCORD_TOKEN` to boot (`2060000`)
- `temporary_uploads` rows now cascade when their `processed_urls` row is deleted (`254ffd8`)
- webui: generic `.error` style no longer inflates error badges (`289bf02`); sidebar state
  persists when collapsed via Escape key (`587f3dd`)

## [0.15.6] - 2026-07-02

### Added

- webui-toggleable URL-only mode for downloads (`45af667`)

### Security

- CodeQL alerts resolved: rate limiting on webui-server + bot stats API routes, `Object.hasOwn`
  guard on `KNOWN_SETTINGS` lookup (prototype-pollution-shaped access), timing-safe basic-auth
  comparison (`4a30404`, `de564a5`)
- `undici` override bumped to `^6.27.0`, resolving 4 security advisories (`2d24e10`)
- dependabot security-updates group bump, 10 packages (`3d5a854`)

### Fixed

- Fixed a rotted `test:e2e` suite: `download.js` had picked up a `getCobaltMediaUrls` import
  (url-only mode) that the e2e module mock for `utils/cobalt.js` didn't provide, so all 4
  full-pipeline e2e tests failed at import time. Added the missing mock export (`46ab83f`)
- Cobalt queue dedup entry registered under the wrong key; now registered before the async
  cache check (`92e6bb7`)
- Sequence-reset race causing duplicate-key errors in CI (`c981fb4`), plus follow-up queue
  dedup / test-reset review findings (`35e58ca`)
- `pgrep` healthcheck replaced with a Node HTTP probe (`98443f8`)
- Cobalt cookie string format corrected in `cookies.example.json` and docs (`d3c5c78`)
- 13 lint issues flagged by a newer ESLint ruleset (`0960445`)
- Stale trimmed-buffer size fallback corrected; `convert.js` now uses `safeInteractionEditReply`
  for its Discord-attachment-upload path (`14c9b31`)
- `undici` pinned via `overrides`; socket-error retry added to `safeInteractionEditReply`,
  cherry-picked from the archived pre-fork history (`d8a733e`)

### Changed

- Wired `npm run test:e2e` into CI: a `test-e2e` job now runs on both GitHub Actions and
  GitLab CI (Node 24, Postgres service) on every push/MR — previously it was runnable only
  locally, which is how it rotted unnoticed (`46ab83f`)
- Removed dead subsystems: Jekyll/Cloudflare KV stats sync, per-call giflossy `docker run`
  (gifsicle now bundled in the app image, giflossy compose service dropped), cobalt rate-limit
  heuristics simplified to explicit 429/rate codes, operations tracker slimmed to lifecycle-only
  logging (`49c2956`)
- webui restyled onto shared design tokens with consistent text casing (`572efdb`)
- Test suite overhauled for speed and parallel-run reliability (`38c86c7`)
- CI: actions bumped to Node24-based majors (`7455e26`); Blacksmith runners reverted to
  GitHub-hosted `ubuntu-latest` (`9c60bf4`); `workflow_dispatch` added to CodeQL for manual
  re-runs (`b04ddd8`)
- Decluttered the project root: `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, and `security.md`
  (renamed `SECURITY.md`) moved into `.github/`, where GitHub surfaces them natively.
  `npm run fetch:security` now writes to `logs/code-scanning-issues.json` instead of the repo
  root. The old `plan.md` was archived to `docs/archive/` (gitignored, local-only) (`e40b2fe`)
- `TODO.md` is now gitignored — it's a local scratch handoff (current state, ranked next
  steps, backlog), not a tracked project artifact. Trimmed its contents to match: dropped
  sections that duplicated `CLAUDE.md`'s dev-loop/rules/architecture documentation.

## [0.15.5] - 2026-07-01

### Security

- **npm dependency update**: `npm update` bumped all dependencies to the latest semver-compatible
  versions, resolving 43 of 47 known vulnerabilities (47 → 4; 3 critical and 14 of 15 high fixed).
  `package.json` unchanged (existing `^` ranges), `package-lock.json` only. (`d4d0d45`)
- **Remaining 4 vulnerabilities (3 moderate, 1 high) are accepted, upstream-only risk**: a transitive
  `undici@6.24.1` pinned by `discord.js@14.26.4` (the latest available release) via
  `@discordjs/rest`/`@discordjs/ws`. `npm audit fix --force` "fixes" this by downgrading to
  `discord.js@13.x`, a breaking API change — not applied. `undici` here is discord.js's own outbound
  HTTP/WS client to Discord's API only, not attacker-facing.

### Fixed

- Corrected three inaccurate entries that had been added to this changelog under `[0.15.4]` without
  matching code ever landing: a claimed `npm run backlog` script (no such script exists), claimed
  `AGENTS.md`-searching behavior in the bot (no such file or code exists in this repo), and a claimed
  "double-count operations on rate-limited requests" fix that doesn't correspond to any change in
  `run-media-command.js`/`command-guards.js`. Removed all three from the `[0.15.4]` entry below since
  they never happened.
- Bumped `package.json`/`package-lock.json` version from `0.15.3` straight to `0.15.5` — the
  `[0.15.4]` entry below had been written and dated (`a04aac8`, 2026-06-26) but the version bump
  itself was never applied to `package.json`, so it had drifted out of sync with the changelog. Since
  this bot is deployed via Docker (not published to npm) and both `0.15.4`'s and `0.15.5`'s changes
  are already fully present in this commit, there is no meaningful distinct `0.15.4` build to bump
  to separately.

## [0.15.3] - 2026-06-26

> Previously mislabeled 0.15.4 — `package.json` was bumped to 0.15.3 for this release
> and 0.15.4 never shipped.

### Added

- Download command full-pipeline E2E tests with module-mocked network boundary
  - `test/commands/download-e2e.test.js` (new file)
  - `test:e2e` npm script (`--experimental-test-module-mocks`)
  - Tests: single-file video → Discord attachment, multi-file picker → multiple attachments, deleted post → curated error, URL cache-hit → CDN URL reply
  - Uses a throwaway temp storage directory per run for filesystem-level isolation
  - Gracefully skips under the main `test:safe` suite when the mock flag is absent

### Changed

- `plan.md` gitignored — `TODO.md` is the canonical handoff

### Fixed

- **yt-dlp error message curation**: user-facing `NetworkError`s in `src/utils/ytdlp.js` no longer leak raw internals
  - "yt-dlp output path is not a file: `/tmp/...`" → generic `yt-dlp output path is not a file`
  - "output file too small (123 bytes)" → generic `yt-dlp segment download failed: output file too small`
  - The byte count is dropped but the `output file too small` substring is preserved so the ffmpeg fallback signal at line ~474 still fires

### Refactored

- **Dedupe rate-limit guard** (`b1de34f`): extracted the ~7-line rate-limit-check-and-reply block duplicated in all six `handle*` functions into `src/commands/shared/command-guards.js` (`replyIfRateLimited`)
- **Migrate download to runMediaCommand wrapper** (`06f4f1c`): Phase 3 complete
- **Migrate convert to runMediaCommand wrapper** (`139e8a1`): Phase 3, part 2
- **Add reply-agnostic runMediaCommand wrapper; migrate optimize** (`4a36e87`): Phase 3, part 1
- **Extract shared url-cache write helpers** (`c4a1053`): Phase 2
- **Extract shared buffer-validation + curated-error helpers** (`bce8f5f`)
- **Consolidate cleanupTempFiles** (`5e088a2`): download.js local wrapper now delegates file deletion to shared `storage.cleanupTempFiles`; only the `tmpDir.removeCallback()` stays in the local wrapper

### Fixed (previous, grouped)

- CodeQL warnings fixed, CI env vars corrected (`fbc25cf`)
- isTwitterXUrl referenceError resolved; X/Twitter yt-dlp fallback wired up (`807bd45`)
- Operations-tracker test suite made deterministic (`0dde377`)
- Version bumped to 0.15.3 and shown as `/stats` footer (`0085063`)

## [0.15.1] - 2025-12-08

### Added

- Added unit tests for `yt-dlp` integration and cleanup utilities
- Added configurable `DISCORD_SIZE_LIMIT` to configuration
- Added `scripts/fix-docker-credentials.sh` script for Docker credential management

### Changed

- Updated CodeQL actions to v4
- Enforced consistent LF line endings via `.gitattributes`
- Applied Prettier formatting to codebase (78 files)
- Fixed executable permissions for shell scripts
- Updated documentation with yt-dlp prerequisites

## [0.15.0] - 2025-12-08

### Added

- yt-dlp integration for YouTube downloads
  - Added new utility module `src/utils/ytdlp.js` for YouTube video downloads via yt-dlp
  - Added `YTDLP_ENABLED` and `YTDLP_QUALITY` configuration options
  - YouTube downloads now use yt-dlp instead of being blacklisted
  - Supports quality selection (1080p max for regular users, unlimited for admins)
  - Added yt-dlp installation to Dockerfile runtime stage

### Changed

- YouTube URLs now use yt-dlp for downloads instead of being blacklisted
- Updated download command to route YouTube URLs to yt-dlp
- Updated wiki documentation to reflect yt-dlp integration for YouTube

## [0.14.3] - 2025-12-06

### Added

- Docker support for Cloudflare KV stats sync
  - Added Cloudflare environment variables to docker-compose.yml (API_TOKEN, ACCOUNT_ID, KV_NAMESPACE_ID, PAGES_PROJECT_NAME)
  - Added `kv:sync-stats:docker` npm script for running KV sync from within Docker containers
  - Improved sync-stats-to-kv.js to handle Docker environment where .env file may not be mounted
  - Enhanced PROD\_\* variable mapping to work with docker-compose.yml environment variable structure

### Changed

- Improved PostgreSQL connection handling for production scripts
  - Enhanced `getDefaultPostgresHost()` to respect explicit POSTGRES_HOST when FORCE_PRODUCTION_MODE is set
  - Allows production scripts (like KV sync) to connect to correct host even when running locally
  - Better logging for host resolution decisions

### Dependencies

- Security updates (from dependabot)
  - `@aws-sdk/client-s3`: `3.940.0` → `3.946.0`
  - `@aws-sdk/lib-storage`: `3.940.0` → `3.946.0`
  - `prettier`: `3.7.3` → `3.7.4`
  - `svelte`: `5.45.2` → `5.45.6`
  - `lucide-svelte`: `0.555.0` → `0.556.0`
  - `vite`: `7.2.6` → `7.2.7`

## [0.14.2] - 2025-12-05

### Changed

- optimized Dockerfile with multi-stage build to reduce image size and build time
  - separated builder stage (with build tools) from runtime stage (production-only dependencies)
  - replaced docker-ce-cli package installation with lightweight Docker CLI binary copy from official Docker image
  - eliminated unnecessary Docker repository setup (gnupg, lsb-release, curl for repo key)
  - build tools (python3, make, g++) no longer included in final runtime image
  - devDependencies automatically excluded through stage separation
  - improved layer caching strategy for faster rebuilds
  - no functional changes, fully backward compatible

### Fixed

- Fixed PostgreSQL initialization race conditions in parallel test execution
  - Added error handling for index conflicts (error 23505) during database initialization
  - Added error handling for table conflicts (error 42P07) when tables already exist
  - Fixed order of operations: drop tables before dropping types to prevent dependency errors
  - Made database initialization fully idempotent for parallel test runs
  - Fixed GitHub Actions test jobs by adding missing WEBUI_PORT=3101 environment variable

### Changed

- Migrated GitHub repository to gronkanium organization
  - Updated all GitHub references from thedorekaczynski to gronkanium organization
  - Updated package.json author field, README badges, and documentation links
  - Updated CHANGELOG version comparison links and Jekyll site references
  - GitLab remote remains unchanged as primary development remote

### Fixed

- Fixed Jekyll site routing and documentation structure
  - Removed \_redirects and \_headers files to fix redirect loop on privacy/terms pages
  - Removed docs from Jekyll site, using GitHub wiki exclusively for documentation
  - Added Cloudflare Pages routing configuration for /docs/ path

## [0.14.0] - 2025-12-03

### Removed

- **BREAKING**: Removed all SQLite database support
  - SQLite is no longer supported as a database backend
  - PostgreSQL is now the only supported database
  - Removed `GRONKA_DB_PATH` environment variable (no longer needed with PostgreSQL)
  - Removed `DATABASE_TYPE` environment variable (no longer needed - always PostgreSQL)
  - Removed SQLite-related code from `scripts/bot-start.js`
  - Removed SQLite references from `docker-compose.yml`
  - Removed SQLite references from test scripts in `package.json`
  - Removed legacy file-based database path logic
  - Test/prod database isolation now done via PostgreSQL database names (`TEST_POSTGRES_DB` vs `POSTGRES_DB`)
  - Migration: users must migrate to PostgreSQL before upgrading to v0.14.0 (see v0.13.0 changelog for migration script)

### Changed

- Simplified database configuration
  - Database configuration now exclusively uses PostgreSQL connection parameters
  - Test mode detection simplified to use `NODE_ENV` instead of database file paths
  - Removed database file path checks from `src/utils/logger.js` and `src/utils/operations-tracker.js`

### Documentation

- Updated all documentation to remove SQLite references
  - Removed `GRONKA_DB_PATH` configuration from all wiki pages
  - Updated blog posts with SQLite deprecation notices
  - Clarified that PostgreSQL is now required
  - Updated configuration examples to show PostgreSQL-only setup

### Added

- Enhanced clean-slate reset script to wipe PostgreSQL databases
  - Updated `scripts/reset-clean-slate.js` to drop all PostgreSQL tables when PostgreSQL is configured
  - Script now handles both database types: drops PostgreSQL tables and deletes SQLite database files
  - Added `wipePostgresDatabase()` function that connects to PostgreSQL and drops all tables in correct order
  - Supports both `DATABASE_URL` and individual PostgreSQL connection parameters
  - Gracefully handles cases where PostgreSQL is not configured or connection fails
  - Updated messaging to clearly indicate both databases are being wiped
- Minimal HTTP stats server built into bot process
  - Bot now includes a lightweight Express server for `/api/stats/24h` endpoint
  - Only serves stats endpoint for Jekyll site integration
  - No file serving - all files served from R2 or Discord
  - Supports basic authentication via `STATS_USERNAME` and `STATS_PASSWORD`
  - Configurable via `SERVER_PORT` and `SERVER_HOST` environment variables

### Changed

- **BREAKING**: Removed standalone server.js and simplified architecture
  - Architecture reduced from 3 processes to 2 processes (bot + webui)
  - Removed `src/server.js` - functionality moved to bot process
  - Bot process now includes minimal HTTP server for stats endpoint only
  - WebUI now calculates stats directly from database and filesystem instead of proxying HTTP requests
  - Docker healthcheck changed from HTTP check to process-based check
  - Updated all startup scripts: `docker-entrypoint.sh`, `bot-start.js`, `local-up.js`, `local-verify.js`
  - Removed `npm run server` script from package.json
  - Files no longer served via HTTP - only from R2 or Discord attachments
  - Migration: existing deployments will automatically work with new architecture, no manual changes needed
- Removed `MAIN_SERVER_URL` configuration variable
  - WebUI no longer needs `MAIN_SERVER_URL` environment variable
  - Stats and health data calculated directly instead of via HTTP proxy
  - Simplified configuration and eliminated port mismatch issues
  - Removed from `webuiConfig` in `src/utils/config.js`
- Simplified server configuration
  - `SERVER_PORT` and `SERVER_HOST` now only used for bot's minimal stats HTTP server
  - Removed unused `CORS_ORIGIN` from server config
  - Configuration is now focused on stats endpoint only

### Documentation

- Updated wiki documentation for new architecture
  - Rewrote `wiki/API-Endpoints.md` to reflect new stats-only HTTP server
  - Updated `wiki/Configuration.md` with simplified server configuration
  - Updated `wiki/Installation.md` to remove server.js startup instructions
  - Updated `wiki/Technical-Specification.md` to mark CDN server as deprecated
  - Updated `wiki/Jekyll-Stats.md` to reflect bot's built-in stats endpoint
  - Added migration notes and version information throughout documentation

### Fixed

- Fixed PostgreSQL test failures after SQLite to PostgreSQL migration
  - Fixed timestamp comparison issues by switching from strict equality to approximate matching (1 second tolerance)
  - Fixed duplicate key violations in logs by ensuring unique timestamps and component names for each test
  - Fixed user count mismatches by using unique user IDs per test run to prevent conflicts with previous test data
  - Fixed connection handling in `insertProcessedUrl` to gracefully handle closed database connections
  - Added cache invalidation in test setup to prevent stale data from previous test runs
  - Updated test files: `test/utils/database.test.js`, `test/utils/user-tracking.test.js`, `test/utils/log-metrics.test.js`
  - Updated database function: `src/utils/database/processed-urls-pg.js` for better error handling
- Fixed WebUI "invalid date" errors for timestamps after PostgreSQL migration
  - PostgreSQL's `postgres.js` library returns BIGINT values as strings instead of numbers
  - WebUI was showing "invalid date" because `new Date(timestamp)` failed when timestamp was a string
  - Created helper functions in `src/utils/database/helpers-pg.js` to convert timestamp fields from strings to numbers
  - Updated all PostgreSQL query functions to convert timestamps before returning:
    - `logs-pg.js` - Converts `timestamp` in `getLogs()` and `getLogMetrics()`
    - `alerts-pg.js` - Converts `timestamp` in `getAlerts()` and `insertAlert()`
    - `operations-pg.js` - Converts `timestamp` in `getOperationLogs()`, `getOperationTrace()`, and `getRecentOperations()` (including nested timestamps in performance metrics steps)
    - `metrics-pg.js` - Converts `timestamp` in `getSystemMetrics()`, `getLatestSystemMetrics()`, and `last_command_at`/`updated_at` in `getUserMetrics()` and `getAllUsersMetrics()`
    - `users-pg.js` - Converts `first_used` and `last_used` in `getUser()`
    - `processed-urls-pg.js` - Converts `processed_at` in `getProcessedUrl()`, `getUserMedia()`, and `getUserR2Media()`
  - All timestamps are now returned as numbers, allowing `new Date()` to parse them correctly
  - WebUI now displays timestamps correctly instead of showing "invalid date"
- Fixed WebUI API empty responses after Postgres migration
  - Fixed critical async/await bug in `src/webui-server/index.js` where `getRecentOperations()` was called without `await` during server startup
  - Operations were not loading from Postgres database at startup, causing empty responses
  - Added proper validation to ensure operations array is valid before processing
  - Enhanced error handling in route handlers (`users.js`, `logs.js`, `metrics.js`) with null/undefined checks
  - Added comprehensive error logging with stack traces for debugging database query failures
  - All endpoints now properly handle async database queries and return correct data types (arrays/numbers instead of empty objects)
  - WebUI API endpoints now return proper JSON responses with data instead of empty `{}` objects

## [0.13.0] - 2025-12-01

### Added

- PostgreSQL database support with SQLite deprecation path
  - Complete PostgreSQL migration implementation
  - Database abstraction layer to route to PostgreSQL
  - PostgreSQL connection pooling and async query support
  - New PostgreSQL-specific modules in `src/utils/database/`:
    - `connection-pg.js` - PostgreSQL connection management
    - `init-pg.js` - PostgreSQL schema initialization
    - `logs-pg.js`, `users-pg.js`, `operations-pg.js`, `metrics-pg.js`, `alerts-pg.js`, `processed-urls-pg.js`, `temporary-uploads-pg.js` - PostgreSQL implementations
  - Migration script: `scripts/migrate-sqlite-to-postgres.js` for seamless data migration
  - PostgreSQL debugging and testing utilities:
    - `scripts/debug-postgres-queries.js` - Query debugging tool
    - `scripts/reset-postgres-sequences.js` - Sequence reset utility
    - `scripts/test-database-wrapper.js` - Database wrapper testing
    - `scripts/test-get24HourStats.js` - Stats testing utility
    - `scripts/test-getAllUsersMetrics.js` - Metrics testing utility
  - **Note**: SQLite was deprecated in this version and removed completely in v0.14.0

### Changed

- **Critical fix**: Fixed async database write issues
  - Resolved critical bug where code was still using synchronous SQLite writes even after switching to PostgreSQL
  - Updated all database operations to use async PostgreSQL API consistently
  - Fixed database operation failures caused by sync/async mismatch
  - All webui-server routes and operations now use async database calls
  - Operations tracker and stats utilities updated for PostgreSQL async support
- Updated all tests to use async database API
  - Fixed test failures caused by synchronous database calls
  - Updated `test/utils/database.test.js`, `test/utils/user-tracking.test.js`, `test/utils/log-metrics.test.js`, `test/utils/logger.test.js`, `test/utils/logger-sanitization.test.js`, `test/webui-server-operations.test.js`
  - All tests now properly await async database operations
  - Added defensive assertions to `test/utils/operations-tracker.test.js` for better reliability

### Dependencies

- Security updates (from dependabot PR #12):
  - `@aws-sdk/client-s3`: `3.937.0` → `3.940.0`
  - `@aws-sdk/lib-storage`: `3.937.0` → `3.940.0`
  - `better-sqlite3`: `12.4.6` → `12.5.0` (removed in v0.14.0)
  - `lucide-svelte`: `0.554.0` → `0.555.0`
  - `prettier`: `3.6.2` → `3.7.3`
  - `svelte`: `5.43.14` → `5.45.2`
  - `vite`: `7.2.4` → `7.2.6`

### Deprecated

- SQLite database support (removed completely in v0.14.0)
  - All users should migrate to PostgreSQL using the provided migration script
  - `GRONKA_DB_PATH` environment variable (replaced by PostgreSQL connection parameters)
  - `DATABASE_TYPE` environment variable (PostgreSQL becomes the only option)

### Fixed

- Fixed failing CI test in `operations-tracker.test.js`
  - Added defensive assertions to ensure operation and step exist before accessing properties
  - Improved test reliability with better error messages

## [0.13.0-prerelease] - 2025-11-30

### Added

- Cloudflare KV and Pages integration for stats
  - Cloudflare KV storage for stats synchronization
  - Automated stats sync from bot server to Cloudflare KV
  - Cloudflare Pages build integration to fetch stats from KV
  - New scripts: `sync-stats-to-kv.js`, `fetch-stats-from-kv.js`
  - Validation and testing scripts: `validate-cloudflare-config.js`, `test-cloudflare-kv.js`
  - New npm scripts: `kv:sync-stats`, `kv:fetch-stats`, `validate:cloudflare`, `test:cloudflare`
  - Comprehensive documentation in `wiki/Cloudflare-Pages-Deployment.md`
  - Stats automatically update in Jekyll site footer via Cloudflare Pages builds

### Changed

- Refactored webui-server.js into modular structure
  - Broke down monolithic `src/webui-server.js` into focused modules organized in `src/webui-server/` subdirectory
  - Created separate modules for different webui concerns:
    - `webui-server/app.js` - Express app setup and configuration
    - `webui-server/index.js` - Main entry point and server startup
    - `webui-server/cache/` - Caching utilities (crypto-cache, stats-cache)
    - `webui-server/middleware/` - Express middleware (security, static file serving)
    - `webui-server/operations/` - Operation-related utilities (enrichment, reconstruction, storage)
    - `webui-server/routes/` - API route handlers (alerts, logs, metrics, moderation, operations, proxy, users)
    - `webui-server/utils/` - Utility functions (auth, validation)
    - `webui-server/websocket/` - WebSocket server implementation (broadcast, handlers, server)
  - Maintained backward compatibility by keeping main `src/webui-server.js` as a thin wrapper that imports from the modular structure
  - All existing npm scripts and imports continue to work without modification
  - Improved code organization, maintainability, and testability
  - No breaking changes - API and functionality remain identical

## [0.12.5] - 2025-11-29

### Added

- Quality parameter to `/convert` command
- Jekyll site footer statistics display
  - 24-hour activity statistics displayed in Jekyll site footer
  - Shows unique users, total files processed, and total data processed in the past 24 hours
  - Automatic stats polling via `scripts/update-jekyll-stats.js`
  - Integration with `scripts/update-jekyll-site.sh` to update stats before each build
  - New API endpoint `/api/stats/24h` for fetching 24-hour activity statistics
  - New environment variable `BOT_API_URL` for configuring bot server API URL
  - Stats display with proper singular/plural grammar handling
  - Graceful error handling - site builds even if stats update fails
  - Added `quality` option to `/convert` command with choices: low, medium, high
  - Allows users to specify GIF quality preset per conversion
  - Defaults to medium quality when not specified

### Changed

- Refactored database.js into modular structure
  - Broke down monolithic `src/utils/database.js` (1948 lines) into focused modules organized in `src/utils/database/` subdirectory
  - Created separate modules for different database concerns:
    - `database/connection.js` - Database connection state management and shared utilities
    - `database/init.js` - Database initialization and schema management
    - `database/logs.js` - Log-related operations (insertLog, getLogs, getLogsCount, getLogComponents, getLogMetrics)
    - `database/users.js` - User-related operations (insertOrUpdateUser, getUser, getUniqueUserCount)
    - `database/processed-urls.js` - Processed URL operations (getProcessedUrl, insertProcessedUrl, getUserMedia, getUserR2Media, deleteProcessedUrl, deleteUserR2Media)
    - `database/operations.js` - Operation tracking (insertOperationLog, getOperationLogs, getOperationTrace, getRecentOperations, getStuckOperations, markOperationAsFailed)
    - `database/metrics.js` - Metrics operations (insertOrUpdateUserMetrics, getUserMetrics, getAllUsersMetrics, insertSystemMetrics, getSystemMetrics)
    - `database/alerts.js` - Alert operations (insertAlert, getAlerts, getAlertsCount)
  - Maintained backward compatibility by keeping main `src/utils/database.js` as a barrel export that re-exports all functions from submodules
  - All existing imports continue to work without modification
  - Improved code organization, maintainability, and testability
  - No breaking changes - function signatures remain identical
- Refactored video-processor.js into modular structure
  - Broke down monolithic `src/utils/video-processor.js` (549 lines) into focused modules organized in `src/utils/video-processor/` subdirectory
  - Created separate modules for different video processing operations:
    - `video-processor/utils.js` - Shared utilities (validateNumericParameter, checkFFmpegInstalled)
    - `video-processor/convert-to-gif.js` - Video to GIF conversion
    - `video-processor/convert-image-to-gif.js` - Image to GIF conversion
    - `video-processor/trim-video.js` - Video trimming functionality
    - `video-processor/trim-gif.js` - GIF trimming functionality
    - `video-processor/metadata.js` - Video metadata extraction
  - Maintained backward compatibility by keeping main `src/utils/video-processor.js` as a barrel export that re-exports all functions from submodules
  - All existing imports continue to work without modification
  - Improved code organization, maintainability, and testability
  - No breaking changes - function signatures remain identical
- Default GIF quality changed from high back to medium
  - Quality default reverted to medium for better balance between file size and quality
  - Applies to all conversions when quality parameter is not specified
  - Configurable via `GIF_QUALITY` environment variable

### Fixed

- Code scanning issues
  - Fixed code scanning alerts and warnings
- Code cleanup
  - Removed unused imports in race-conditions test

## [0.12.4] - 2025-11-27

### Added

- GIF and video trimming functionality
  - Added `start_time` and `end_time` parameters to `/convert` and `/download` commands
  - Support for trimming GIFs and videos before processing
  - Comprehensive test coverage for trimming functionality
- Video trimming support for `/convert` command

### Changed

- CI/CD pipeline improvements
  - Restructured GitLab CI with multiple descriptive stages (setup, validate, test:utils, test:commands, test:scripts, test:integration)
  - Restructured GitHub Actions to match GitLab CI structure with segmented test execution
  - Tests now run in parallel across separate jobs for better visibility and faster feedback
  - Improved test organization and categorization
- Docker production configuration now explicitly uses data-prod directories
  - Updated docker-compose.yml to set `GRONKA_DB_PATH` using `PROD_GRONKA_DB_PATH` environment variable (defaults to `./data-prod/gronka.db`)
  - Updated docker-compose.yml to set `GIF_STORAGE_PATH` using `PROD_GIF_STORAGE_PATH` environment variable (defaults to `./data-prod/gifs`)
  - Production Docker containers now write to `data-prod` directory instead of deprecated `data` directory
  - Ensures production data is isolated from test data and prevents test users from polluting production database
- Simplified docker-up script
  - Removed container status verification loop from docker-up.ps1
  - Script now starts containers and exits immediately without verification delays
  - Faster startup experience for development
- WebUI layout improvements for better readability and visual hierarchy
  - Added max-width constraints (1400px) to main content areas to prevent edge-to-edge stretching
  - Centered content on large screens with automatic margins
  - Improved table column sizing with min/max width constraints for better readability
  - Enhanced responsive design with better breakpoint handling
  - Optimized card and section layouts across all pages (Users, Operations, Logs, Monitoring, Stats, Health)
  - Better text overflow handling with ellipsis and word wrapping
  - Improved spacing and visual hierarchy throughout the interface
- Code refactoring and cleanup
  - Replaced MAX_GIF_WIDTH and DEFAULT_FPS with GIF_QUALITY preset system
  - Cleanup of unused code and configuration inconsistencies
  - Improved code organization and maintainability

### Fixed

- Fixed useless conditional checks flagged by GitHub Advanced Security
  - Removed always-false conditionals related to `treatAsGif` variable in GIF handling code
  - Simplified code logic in download command
- Fixed missing `tmp` package in production Docker builds
  - Moved `tmp` package from devDependencies to dependencies in package.json
  - Package is required by production code (`src/commands/download.js`) but was being removed by `npm prune --production`
  - Resolves bootloop issue where containers failed to start with "Cannot find package 'tmp'" error
- Fixed webui health check 500 error
  - Created missing `data-prod/gifs` directory in Dockerfile
  - Health check endpoint now passes when storage directory exists
  - Updated Dockerfile to create both `data-prod/gifs` and `data-test/gifs` directories for future builds
- Fixed storage directory creation for test and production environments
  - Updated server health check to automatically create storage directory if it doesn't exist
  - Server now creates `data-test/gifs` or `data-prod/gifs` directories automatically on startup
  - Prevents 500 errors on `/api/health` endpoint when directories are missing
  - Works for both `bot:test:webui` and `bot:prod:webui` commands
- Fixed video trimming and file type cache validation issues
- Fixed operations tracker test failures - fixed duration calculation test and variable initialization order
- Fixed CI/CD test job failures - use npx cross-env in test jobs to fix command not found error

### Removed

- Deferred downloads feature
  - Removed deferred download queue system that was never used in practice
  - Removed deferred download notification handlers
  - Removed "try again later" button UI from rate limit error messages
  - Removed test suite for deferred download functionality (453 test lines)
  - Rate limit errors now show a simple error message instructing users to try again later
  - Removed 1556 lines of code across 7 files (queue system, notifiers, tests, and related integrations)
  - Simplifies codebase by removing unused functionality that added unnecessary complexity

## [0.12.3-beta] - 2025-11-26

### Added

- Cookie authentication support for Cobalt restricted content
  - Added cookies.example.json with Twitter, Instagram, and Reddit cookie format examples
  - Updated docker-compose.yml to enable COOKIE_PATH and volume mount for cookies.json
  - Comprehensive documentation in Docker-Deployment.md covering setup, supported services, error handling, and security considerations
  - Enables Cobalt to access content requiring authentication from social media platforms
- R2 moderation system for managing user uploads
  - New moderation page in WebUI for viewing and managing user uploads stored in R2
  - Support for filtering and searching user media by file type
  - Pagination support for user list and media display
- Comprehensive test suite additions
  - Added tests for operations tracker, deferred download notifier, and operations search APIs
  - Improved test coverage for operation duration and status tracking
- Buffer size validation for video downloads
  - Added validation to ensure video buffers meet size requirements before processing
- Info-level logging for Discord uploads
  - Enhanced logging to include URLs when files are uploaded to Discord

### Changed

- Pre-commit hook improvements
  - Hook now automatically fixes formatting and linting issues when possible
  - Improved developer experience with auto-fix capabilities
- Video download limit reduction
  - Reduced maximum video download size from 500MB to 100MB
  - Updated tests to reflect new limit
- Pagination improvements
  - Added pagination to moderation page user list
  - Improved media pagination in moderation interface
- GitHub repository URL updates
  - Updated repository references to reflect current GitHub organization

### Fixed

- Discord URL tracking in database
  - Fixed issue where Discord attachment URLs were not being saved to database when files uploaded to Discord
  - Now properly captures Discord attachment URLs for tracking
- Operation duration calculation
  - Ensured operation duration is always at least 1ms to prevent zero-duration operations
  - Fixed test timing issues related to duration calculations
- Test mocks and assertions
  - Corrected test mocks for Discord.js Collection API
  - Fixed duration assertion issues in test suite
- R2 URL database storage
  - Fixed issue where R2 URLs were being saved to database even when files were not actually uploaded to R2
  - Only saves R2 URLs when files are successfully uploaded
- Log verbosity reduction
  - Reduced unnecessary log verbosity in various components

## [0.12.2-beta] - 2025-11-25

### Added

- Discord upload support for cached GIFs
  - Cached GIFs under 8MB are now uploaded as Discord attachments instead of URLs
  - Provides better user experience with direct file previews for cached conversions
  - Automatic fallback to R2 URL if Discord upload fails
- Operations search and debug page
  - New advanced operations search endpoint with filtering capabilities
  - New OperationsDebug page in WebUI for searching and filtering operations
  - Support for filtering by operation ID, status, type, user, URL pattern, date range, duration, and file size
  - Related operations endpoint for finding operations with matching URLs

### Changed

- Default quality setting changed from medium to high
  - All new conversions now default to high quality unless user specifies otherwise
  - Applies to convert and optimize commands
- Pre-commit hook optimization
  - Hook now only checks staged files instead of all files
  - Faster commit times by skipping checks on unchanged files
  - Only runs check:sync when package files are staged
  - Only runs linting on JavaScript/TypeScript files
  - Only runs formatting checks on Prettier-supported files
- GIF quality improvements
  - Use floyd-steinberg dithering for better color accuracy
  - Improved palette generation for better visual quality
- Operations tracking enhancements
  - Multi-instance support for operations tracking (supports multiple WebUI instances)
  - Enhanced logging with detailed operation steps for optimize command
  - Better operation step tracking with metadata
- WebUI styling improvements
  - Improved log level toggle button styling and compactness
  - Better table layout and spacing in user profile operations table
  - Enhanced error display formatting
  - Improved trace step display with better empty state handling

### Fixed

- Palette generation compatibility
  - Removed stats_mode=single from palettegen to fix compatibility issues with some FFmpeg versions
- GIF optimizer logging verbosity
  - Reduced logging verbosity by changing info-level logs to debug for path conversion details

## [0.12.1-beta] - 2025-11-25

### Added

- GitHub issue templates
  - Added issue templates for bug reports, feature requests, and other common issue types

### Changed

- Reorganized webui files into structured folders
  - Improved code organization and maintainability
- Updated repository references from p2xai to thedorekaczynski
  - Updated all repository references to reflect new organization name

### Fixed

- CodeQL false positives suppression
  - Suppressed false positive alerts for log injection and network-to-file access
- CodeQL security issues
  - Resolved log injection vulnerabilities
  - Fixed network data validation issues
- CodeQL-recognized sanitization patterns
  - Applied CodeQL-recognized sanitization patterns for log injection prevention
- CodeQL security vulnerabilities and warnings
  - Resolved additional CodeQL security vulnerabilities and warnings

### Dependencies

- Bumped body-parser from 2.2.0 to 2.2.1

### Removed

- Deleted wiki-repo
  - Removed wiki repository from project structure

## [0.12.0-prerelease] - 2025-11-25

### Added

- Test and production bot support with environment variable prefixes
  - Support for `TEST_*` and `PROD_*` prefixed environment variables for running separate test and production bots
  - New `bot-start.js` script that handles TEST/PROD prefixes and maps prefixed env vars to standard names
  - `register-commands.js` now supports TEST/PROD prefixes for command registration
  - Separate database files: `gronka-test.db` and `gronka-prod.db` for isolated data storage
  - New npm scripts for bot management:
    - `bot:test` / `bot:prod` - Start test or production bot
    - `bot:test:webui` / `bot:prod:webui` - Start bot with webui server
    - `bot:test:dev` / `bot:prod:dev` - Start bot with watch mode for development
    - `bot:register:test` / `bot:register:prod` - Register Discord commands for test or production bot
  - Support for prefixed configuration variables (e.g., `TEST_ADMIN_USER_IDS`, `PROD_CDN_BASE_URL`, `TEST_R2_BUCKET_NAME`)
  - Allows running both test and production bots simultaneously with independent configurations
- Local development scripts
  - Cross-platform scripts for managing local development environment
  - Similar to docker scripts but for local development
  - Scripts for starting, stopping, restarting, and verifying local services
- Wiki documentation and cloudflared configuration
  - Added wiki documentation structure
  - Cloudflared tunnel configuration for local development

### Security

- Shell metacharacter validation in optimize command
  - Added validation to prevent command injection via file paths in gif-optimizer.js
  - Checks for dangerous shell metacharacters in input and output paths
  - Throws ValidationError if invalid characters are detected

### Fixed

- Ntfy.sh notifications now properly contain duration metadata
  - Fixed operation ID handling through the notification pipeline
  - Duration information now correctly passed to ntfy notifications
- CSS asset loading through cloudflared tunnel
  - Fixed 404 errors for CSS assets when using cloudflared tunnel
  - Updated to use relative_url for CSS assets
- Privacy and terms documentation updates
  - Updated documentation for accuracy

### Changed

- **BREAKING**: Default upload strategy changed from R2-first to Discord-first
  - Files now default to Discord attachments for better user experience
  - Falls back to R2 storage for files larger than 8MB
  - Affects all commands: convert, download, optimize
  - Provides direct file previews in Discord for smaller files
- Docker configuration updates
  - Updated docker-compose.yml with new environment variable structure
  - Added data-test and data-prod volume mounts for separate test/prod data storage
  - Updated default environment variable handling for PROD/TEST prefixes
- Jekyll posts now tracked in git
- Updated .gitignore to exclude prod/test data folders
- Improved markdown formatting across documentation files
- Removed .cloudflared/config.yml from git tracking (now in .gitignore)

## [0.11.4-prerelease] - 2025-11-24

### Added

- Discord attachment support for files under 8MB
  - Files smaller than 8MB are now sent as Discord attachments instead of URLs
  - Provides better user experience with direct file previews in Discord
  - Automatic detection based on file size using `shouldUploadToDiscord()` helper
  - All commands (download, convert, optimize) support Discord attachments
  - Enhanced storage functions return buffer and upload method information
- Stuck operations cleanup system
  - Automatic cleanup runs every 5 minutes to detect and resolve stuck operations
  - Configurable timeout (default 10 minutes) for stuck operation detection
  - Users receive DM notifications when their stuck operations are cleaned up
  - New `cleanupStuckOperations()` function in operations-tracker.js
  - Manual cleanup script: `fix-stuck-operations.js` (accessible via `npm run fix:stuck-ops`)
  - Enhanced database functions: `getStuckOperations()`, `markOperationAsFailed()`
- Fast Docker reload scripts
  - Cross-platform fast reload for development (JS wrapper, PowerShell, Bash)
  - New npm script: `docker:reload:fast` for faster iteration cycles
  - Platform detection and appropriate script execution
- Dockerfile cache strategy documentation
  - Added comments throughout Dockerfile explaining cache invalidation points
  - Documents which layers are cached and when they invalidate
  - Helps with build optimization understanding
- Log metrics test suite
  - Comprehensive tests for `getLogMetrics()` function
  - Tests component filtering, level aggregation, and edge cases

### Changed

- Storage function return format
  - `saveGif()`, `saveVideo()`, and `saveImage()` now return `{ url, buffer, method }` object
  - `url`: File URL or local path
  - `buffer`: File buffer for Discord attachments
  - `method`: 'discord' or 'r2' based on file size
  - **BREAKING**: Code using these functions must be updated to use `.url` property
- Rate limiting improvements
  - Localhost (IPv4 and IPv6) now bypasses rate limiting for development
  - Health check endpoint (`/health`) excluded from rate limiting
  - Rate limiter middleware moved after `/health` route
  - Improved skip logic for internal network requests
- Deferred download notifications
  - Updated to support Discord attachments via `AttachmentBuilder`
  - Can now send files as attachments or URLs based on size

### Fixed

- Test suite updates for new storage return format
  - Updated `storage.test.js` to use `.url` property from storage function returns
  - Fixed `database.test.js` metadata parsing (getLogs already parses JSON)

## [0.11.3-prerelease] - 2025-11-24

### Added

- Docker webui rebuild scripts
  - Added `docker:rebuild-webui` npm script
  - Cross-platform scripts (JS wrapper, bash, PowerShell) for rebuilding webui in Docker containers
  - Installs devDependencies and builds webui inside container
- Operation duration tracking in notifications
  - Automatic duration calculation and display in ntfy notifications
  - Duration formatting (ms, seconds, minutes, hours)
  - Duration display in Alerts.svelte metadata
- Stats caching improvements
  - Added 30-second cache for stats API endpoint in webui-server.js
  - Added localStorage caching (5min TTL) for error metrics and storage stats in Monitoring.svelte
  - Reduces load on main server and improves dashboard responsiveness
- User operations pagination
  - Added pagination support for user operations in UserProfile.svelte
  - Offset and limit parameters for efficient data loading
  - Real-time WebSocket updates refresh current page
- getOperation() function in operations-tracker.js for retrieving operations by ID

### Changed

- Social media URL cache behavior
  - Skip cache for social media URLs if cached result is not a GIF
  - Allows social media URLs to be processed fresh through Cobalt for conversion
  - Improves conversion quality for social media content
- Storage stats calculation improvements
  - Added mutex to prevent concurrent filesystem scans for the same storage path
  - Added 30-second timeout protection for stats calculations
  - Enhanced error handling with safe default values
  - Improved input validation for storage paths
- File size formatting improvements
  - Added comprehensive input validation (null, undefined, NaN, negative numbers)
  - Better error handling and logging for edge cases
  - Returns safe defaults instead of throwing errors
- Storage path validation
  - Enhanced getStoragePath() with input validation and error handling
  - Better error messages and logging
- Database query improvements
  - Added excludeComponentLevels parameter for filtering specific component+level combinations
  - Allows fine-grained log filtering (e.g., exclude webui INFO logs but keep ERROR/WARN)
- Operation trace improvements
  - Update 'created' step status to 'success' when execution steps exist
  - Better status tracking for operation lifecycle
- Stats endpoint improvements
  - Enhanced validation and error handling
  - Better error messages and logging
  - Safe default values on errors
- Rate limiting adjustments
  - Increased stats endpoint rate limit from 10 to 60 requests per 15min
  - Supports dashboard polling at 30s intervals
- Stats API endpoint path
  - Fixed webui-server.js to use `/api/stats` instead of `/stats`
  - Matches main server API structure
- WebUI logs filtering
  - Exclude webui INFO logs from logs list to reduce noise
  - Keep ERROR/WARN logs from webui visible for monitoring
- Error metrics endpoint
  - Don't exclude webui from error/warning counts
  - Only exclude webui INFO logs from totals/aggregations
- User operations endpoint
  - Improved database querying to fetch all operations for accurate counting
  - Better pagination support with offset and limit

### Fixed

- Stats endpoint validation and error handling
- Storage path validation edge cases
- File size formatting edge cases (null, undefined, NaN, negative numbers)
- Concurrent stats calculation race conditions
- Stats API endpoint path mismatch between webui-server and main server
- Rate limiting too strict for dashboard polling

## [0.11.2] - 2025-11-24

### Security

- Fixed insecure temporary file creation in test files
  - Replaced `os.tmpdir()` with `tmp` library for secure temporary file handling
  - Resolves CodeQL alerts #61, #60, #59 (CWE-377, CWE-378)

### Added

- Comprehensive test suite with 130 new tests
  - Logger sanitization tests (17 tests)
  - Serve-site security tests (22 tests)
  - WebUI rate limit tests (12 tests)
  - Video-processor validation tests (29 tests)
  - Docker-verify wrapper tests (12 tests)
  - Docker-copy-webui wrapper tests (12 tests)
  - Fetch-code-scanning-issues tests (22 tests)
  - Enhanced existing logger tests with sanitization (4 new tests)
- Command source tracking in operations
  - Track whether commands come from slash commands or context menus
  - Display command source in WebUI user profiles
- User metrics broadcast callback support in operations-tracker.js

### Changed

- Improved code formatting in bot.js, convert.js, download.js, database.js, optimize.js, modals.js, and webui-server.js
- Updated index.html formatting
- Enhanced operation context tracking with commandSource metadata
- Added rule to use `tmp` library for all temporary file operations

### Fixed

- Logger test: sanitization only removes control characters, not text content
- Test failures: simplified fetch-code-scanning-issues tests and fixed Linux path handling
- Stop tracking code-scanning-issues.json in git (now properly ignored)

## [0.11.2-prerelease] - 2025-11-24

### Added

- Comprehensive test suite with 130 new tests
  - Logger sanitization tests (17 tests)
  - Serve-site security tests (22 tests)
  - WebUI rate limit tests (12 tests)
  - Video-processor validation tests (29 tests)
  - Docker-verify wrapper tests (12 tests)
  - Docker-copy-webui wrapper tests (12 tests)
  - Fetch-code-scanning-issues tests (22 tests)
  - Enhanced existing logger tests with sanitization (4 new tests)
- Command source tracking in operations
  - Track whether commands come from slash commands or context menus
  - Display command source in WebUI user profiles
- User metrics broadcast callback support in operations-tracker.js

### Changed

- Improved code formatting in bot.js, convert.js, download.js, database.js, optimize.js, modals.js, and webui-server.js
- Updated index.html formatting
- Enhanced operation context tracking with commandSource metadata

### Fixed

- Logger test: sanitization only removes control characters, not text content
- Test failures: simplified fetch-code-scanning-issues tests and fixed Linux path handling
- Stop tracking code-scanning-issues.json in git (now properly ignored)

## [0.11.1-prerelease] - 2025-11-24

### Security

- Fixed additional CodeQL security vulnerabilities

## [0.11.0-prerelease] - 2025-11-24

### Security

- Resolved all 17 CodeQL security vulnerabilities
  - Fixed log injection vulnerability by sanitizing user input in logger
  - Fixed file system race conditions in optimize command
  - Fixed insecure temporary file creation in test files using tmp package
  - Fixed HTTP-to-file access vulnerabilities in optimize.js and convert.js with path validation
  - Fixed command injection in gif-optimizer.js by using spawn instead of exec
  - Fixed 8 path injection issues in serve-site.js with path validation
  - Fixed reflected XSS in serve-site.js with HTML escaping
  - Fixed type confusion through parameter tampering
  - Added rate limiting to webui-server.js file-serving routes
  - Fixed incomplete sanitization in docker-security.test.js
- Enhanced security measures
  - Added file buffer validation with magic byte checking for gif/video files
  - Improved error handling to show specific messages to users
  - Standardized all user-facing messages to lowercase monotone style
  - Documented file size limits in command descriptions and readme

### Added

- GitHub security features
  - Added GitHub Dependabot for automated dependency updates
  - Added CodeQL security scanning workflow
  - Added dependency review workflow
  - Added fetch-code-scanning-issues.js script to fetch security alerts
- Documentation
  - Added TODO.md for tracking tasks (github templates, wiki, documentation, logs toolbar fix)

### Changed

- WebUI improvements
  - Redesigned user profile page for compact layout
    - Consolidated header, stats, and command breakdown into single section
    - Hide empty sections instead of showing large empty state blocks
    - Convert operations from cards to compact table format
    - Limit activity timeline to 10 most recent entries in compact table
    - Reduced all spacing: container gaps (2rem->1rem), padding (1.5rem->1rem), stat values (2rem->1.5rem)
    - Made media table more compact with reduced padding and font sizes
    - Improved space efficiency throughout the profile page
  - Updated to Svelte 5 with mount() API for component mounting
  - Updated command handlers, database utilities, and webui components
- DevOps
  - Optimized CI/CD workflows: skip CodeQL for dependabot, add path filters, add concurrency controls
  - Removed prettier check from github ci workflow
  - Restored escapeShellArg function in gif-optimizer.js for test compatibility
  - Added FFmpeg installation to CI workflow for both test jobs

### Dependencies

- Major dependency updates (11 packages)
  - @aws-sdk/client-s3: 3.936.0 → 3.937.0
  - @aws-sdk/lib-storage: 3.936.0 → 3.937.0
  - discord.js: 14.24.2 → 14.25.1
  - dotenv: 16.6.1 → 17.2.3 (major)
  - express: 4.21.2 → 5.1.0 (major)
  - express-rate-limit: 7.5.1 → 8.2.1 (major)
  - marked: 17.0.0 → 17.0.1
  - @sveltejs/vite-plugin-svelte: 3.1.2 → 6.2.1 (major)
  - concurrently: 8.2.2 → 9.2.1 (major)
  - svelte: 4.2.20 → 5.43.14 (major)
  - vite: 5.4.21 → 7.2.4 (major)

### Fixed

- Fixed code style issues in serve-site.js
- Fixed formatting for CI
- Fixed linting errors: add caughtErrorsIgnorePattern to eslint config, remove unused imports

### Removed

- Removed aspirations.md

## [0.10.0] - 2025-11-23

### Security

- Added comprehensive Docker security tests for vulnerability detection
  - Added 22 new security tests covering resource limits, capabilities, namespace isolation
  - Tests for path traversal, container escape prevention, docker API security
  - Added health check security, network security, and filesystem security tests
- Fixed Docker security test false positives for CI workspace paths
  - Only flag direct mounts of sensitive root directories (depth <= 1)
  - Skip checks for known CI workspace paths (/home/runner/work/, /builds/, etc.)
  - Prevents false positives when ./data resolves to CI workspace paths

### Added

- Windows PowerShell support for docker scripts
  - Created PowerShell versions of docker-up, docker-reload, and docker-restart scripts
  - Added cross-platform Node.js wrappers that detect OS and run appropriate script
  - Updated package.json to use wrappers instead of direct bash calls
  - Fixed profile argument handling in PowerShell (using array splatting)
  - Updated message text from 'may take a while' to 'will take a while'
  - Scripts now show docker compose output for better visibility
- CI/CD tests for GitHub

### Fixed

- Fixed pre-commit hook for SSH/WSL environment
- Fixed version tagging logic: only mark versions with hyphen as prerelease, not 0.x versions

### Changed

- Updated GitHub repository references from p2xai to thedorekaczynski
- Removed inspiration section from README

## [0.9.0] - 2025-11-22

### Added

- Initial tracked release
- Core Discord bot functionality
  - `/download` command for downloading media from social media platforms
  - `/convert` command for converting videos and images to GIFs
  - `/optimize` command for optimizing existing GIFs
  - `/stats` command for viewing storage statistics
  - Context menu commands: "convert to gif", "download", "optimize"
  - Support for multiple media formats (mp4, mov, webm, avi, mkv, png, jpg, jpeg, webp, gif)
- WebUI dashboard
  - Statistics and monitoring interface
  - User profiles and activity tracking
  - Operations tracking
  - Logs viewer
  - Health monitoring
  - Alerts system
- Docker support
  - Docker Compose configuration
  - Multi-service setup (app, cobalt, webui)
  - Health checks and restart policies
- R2 storage integration
  - Cloudflare R2 support for storing and serving media files
  - Automatic upload to R2 when configured
  - Fallback to local filesystem storage
  - Public domain serving via R2
- Cobalt integration
  - Self-hosted API for downloading media from social platforms
  - Support for Twitter/X, TikTok, Instagram, YouTube, Reddit, Facebook, Threads
  - Automatic media detection and download
- Local server
  - Health check endpoint
  - Stats API endpoint
  - Static HTML pages (terms, privacy)
- Database utilities
  - SQLite database for tracking operations, users, and metrics
  - Log storage and retrieval
  - User metrics tracking
- File size limits
  - GIF optimization: maximum 50mb
  - Video conversion: maximum 100mb
  - Image conversion: maximum 50mb
  - Video download: maximum 500mb
  - Image download: maximum 50mb
  - Admin bypass for downloads
- Rate limiting
  - Express rate limiting for file-serving routes
  - Admin user bypass support
- Development tools
  - ESLint and Prettier configuration
  - Husky git hooks
  - Pre-commit validation
  - Docker buildx setup for cache support

[0.15.4]: https://github.com/gronkanium/gronka/compare/v0.15.3...v0.15.4
[0.15.0]: https://github.com/gronkanium/gronka/compare/v0.14.3...v0.15.0
[0.13.0]: https://github.com/gronkanium/gronka/compare/v0.13.0-prerelease...v0.13.0
[0.12.5]: https://github.com/gronkanium/gronka/compare/v0.12.4...v0.12.5
[0.12.4]: https://github.com/gronkanium/gronka/compare/v0.12.3-beta...v0.12.4
[0.12.3-beta]: https://github.com/gronkanium/gronka/compare/v0.12.2-beta...v0.12.3-beta
[0.12.2-beta]: https://github.com/gronkanium/gronka/compare/v0.12.1-beta...v0.12.2-beta
[0.12.1-beta]: https://github.com/gronkanium/gronka/compare/v0.12.0-prerelease...v0.12.1-beta
[0.12.0-prerelease]: https://github.com/gronkanium/gronka/compare/v0.11.4-prerelease...v0.12.0-prerelease
[0.11.3-prerelease]: https://github.com/gronkanium/gronka/compare/v0.11.2...v0.11.3-prerelease
[0.11.2]: https://github.com/gronkanium/gronka/compare/v0.11.1-prerelease...v0.11.2
[0.11.2-prerelease]: https://github.com/gronkanium/gronka/compare/v0.11.1-prerelease...v0.11.2-prerelease
[0.11.1-prerelease]: https://github.com/gronkanium/gronka/compare/v0.11.0-prerelease...v0.11.1-prerelease
[0.11.0-prerelease]: https://github.com/gronkanium/gronka/compare/v0.10.0...v0.11.0-prerelease
[0.10.0]: https://github.com/gronkanium/gronka/compare/v0.9.0...v0.10.0
[0.9.0]: https://github.com/gronkanium/gronka/releases/tag/v0.9.0
