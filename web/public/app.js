import {
  esc,
  $,
  api,
  online,
  turnstileReady,
  turnstileToken,
  warmTurnstile,
  icon,
  save,
  copyTo,
  mb,
  ApiError,
} from '/common.js';

const root = document.documentElement;
const form = $('#form');
const input = $('#url');
const panel = $('#panel');
const peng = $('#peng');
const asleep = $('#asleep');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

const SITES = [
  ['tiktok', 'tiktok'],
  ['instagram', 'instagram'],
  ['instagr.am', 'instagram'],
  ['x.com', 'x'],
  ['twitter', 'x'],
  ['fixupx', 'x'],
  ['fixvx', 'x'],
  ['youtu', 'youtube'],
  ['reddit', 'reddit'],
  ['redd.it', 'reddit'],
  ['facebook', 'facebook'],
  ['fb.watch', 'facebook'],
  ['pinterest', 'pinterest'],
  ['pin.it', 'pinterest'],
  ['bsky', 'bluesky'],
  ['imgur', 'imgur'],
  ['medal', 'medal'],
  ['klipy', 'klipy'],
  ['tumblr', 'tumblr'],
  ['streamable', 'streamable'],
  ['twitch', 'twitch'],
  ['vimeo', 'vimeo'],
  ['soundcloud', 'soundcloud'],
  ['spotify', 'spotify'],
  ['music.apple.com', 'apple music'],
  ['giphy', 'giphy'],
  ['tenor', 'tenor'],
  ['mega.nz', 'mega'],
  ['threads', 'threads'],
  ['snapchat', 'snapchat'],
  ['dailymotion', 'dailymotion'],
  ['bilibili', 'bilibili'],
  ['nicovideo', 'niconico'],
  ['newgrounds', 'newgrounds'],
  ['loom.com', 'loom'],
  ['discord', 'discord'],
];

export function firstUrl(text) {
  const found = String(text).match(
    /(?:https?:\/\/|www\.|\b[\w-]+(?:\.[\w-]+)*\.[a-z]{2,}\/)[^\s<>"']+/i
  )?.[0];
  if (!found) return null;
  try {
    const url = new URL(/^https?:/i.test(found) ? found : `https://${found}`);
    return url.hostname.includes('.') ? url.href : null;
  } catch {
    return null;
  }
}

export function siteOf(url) {
  const host = new URL(url).hostname.replace(/^(www|m|vm|vt)\./, '');
  // a key with a dot is a whole domain, or dropbox.com would count as x.com
  const owns = key => (key.includes('.') ? `.${host}`.endsWith(`.${key}`) : host.includes(key));
  return SITES.find(([key]) => owns(key))?.[1] ?? host;
}

const pose = name => {
  peng.src = `/p/${name}.svg`;
};
const MODE_FRAMES = {
  auto: [],
  audio: ['eyes-1', 'eyes-2', 'eyes'],
  mute: ['ears-1', 'ears-2', 'ears'],
};
let modeShown = 'auto';
let flip;
const restPose = () => MODE_FRAMES[form.mode.value]?.at(-1) ?? 'idle';
function playMode(next) {
  clearInterval(flip);
  stopFlip();
  const from = MODE_FRAMES[modeShown] ?? [];
  const to = MODE_FRAMES[next] ?? [];
  modeShown = next;
  if (root.dataset.phase !== 'idle') return;
  const back = from.length ? [...from.slice(0, -1).reverse(), 'idle'] : [];
  const frames = reduceMotion ? [to.at(-1) ?? 'idle'] : [...back, ...to];
  if (!frames.length) return;
  flip = setInterval(() => {
    pose(frames.shift());
    if (!frames.length) clearInterval(flip);
  }, 80);
}
// flipbooks, drawn by gronka-promos/projects/mascot/web.py: frames, ms per frame, loops
const range = (name, n) => Array.from({ length: n }, (_, i) => `${name}-${i + 1}`);
const FLIPS = {
  fetching: [range('filing', 45), Array(45).fill(133), true],
  wave: [range('wave', 12), Array(12).fill(133), false],
  still: [['still-1', 'still-2', 'still-3', 'still-2'], [1400, 900, 160, 900], true],
  gotit: [['got-1', 'got-2', 'got-3', 'done'], [140, 140, 360], false],
  party: [range('party', 40), Array(40).fill(1000 / 30), true],
  nope: [['nope-1', 'nope-2', 'failed'], [160, 420], false],
  asleep: [['asleep', 'asleep-2', 'asleep-3', 'asleep-2'], [900, 700, 900, 700], true],
  fidget: [['fidget-1', 'fidget-2', 'fidget-1', 'idle'], [500, 160, 400], false],
  gum: [
    [...range('gum', 5), 'gum-pop', 'gum-after', 'idle'],
    [420, 380, 340, 300, 260, 220, 900],
    false,
  ],
  coffee: [
    ['coffee-1', 'coffee-2', 'coffee-1', 'coffee-2', 'coffee-3', 'coffee-4', 'coffee-2', 'idle'],
    [420, 420, 420, 420, 900, 700, 420],
    false,
  ],
  paper: [
    ['paper-1', 'paper-2', 'paper-1', 'paper-3', 'paper-4', 'paper-2', 'idle'],
    [900, 900, 900, 160, 200, 900],
    false,
  ],
  yoyo: [
    [...Array(3).fill(['yoyo-1', 'yoyo-2', 'yoyo-3', 'yoyo-2']).flat(), 'idle'],
    Array(12).fill(140),
    false,
  ],
  phones: [[...Array(4).fill(range('phones', 4)).flat(), 'idle'], Array(16).fill(240), false],
  juggle: [[...Array(4).fill(range('juggle', 6)).flat(), 'idle'], Array(24).fill(120), false],
};
const ACTIVITIES = ['fidget', 'fidget', 'gum', 'coffee', 'paper', 'yoyo', 'phones', 'juggle'];
let flipTimer;
const stopFlip = () => clearTimeout(flipTimer);
const preload = names => names.forEach(name => (new Image().src = `/p/${name}.svg`));
// play a flipbook; a loop runs `times` rounds (forever by default), then `then` (a pose name or a function)
function play(name, { times = Infinity, then } = {}) {
  stopFlip();
  const [frames, ms, loop] = FLIPS[name];
  const finish = () => (typeof then === 'function' ? then() : then && pose(then));
  if (reduceMotion) {
    pose(typeof then === 'string' ? then : loop ? frames[0] : frames.at(-1));
    if (typeof then === 'function') then();
    return;
  }
  preload(frames);
  let i = 0;
  let round = 0;
  const step = () => {
    pose(frames[i]);
    const wait = ms[i] ?? 0;
    i += 1;
    if (i === frames.length) {
      round += 1;
      if (!loop || round >= times) {
        if (then) flipTimer = setTimeout(finish, wait);
        return;
      }
      i = 0;
    }
    flipTimer = setTimeout(step, wait);
  };
  step();
}
function scheduleActivity() {
  if (reduceMotion) return;
  setTimeout(
    () => {
      scheduleActivity();
      const idleNow =
        root.dataset.phase === 'idle' &&
        form.mode.value === 'auto' &&
        asleep.hidden &&
        !document.hidden &&
        document.activeElement !== input;
      if (idleNow) play(ACTIVITIES[Math.floor(Math.random() * ACTIVITIES.length)]);
    },
    35000 + Math.random() * 35000
  );
}
function setState(state, penguin) {
  stopFlip();
  root.dataset.phase = state;
  pose(penguin);
}
const draw = html => {
  panel.innerHTML = html;
  if (html)
    requestAnimationFrame(() =>
      panel.scrollIntoView({ block: 'nearest', behavior: reduceMotion ? 'auto' : 'smooth' })
    );
};

let job = null;
let timer = null;
const stopTimer = () => clearInterval(timer);

function idle() {
  stopTimer();
  job?.abort();
  job = null;
  setState('idle', restPose());
  draw('');
}
function cancel() {
  idle();
  $('#go').focus();
}
function another() {
  input.value = $('#start').value = $('#end').value = '';
  idle();
  input.focus();
}

const STAGES = [
  [0, 'looking at the link'],
  [3, 'getting it from {site}'],
  [12, 'still getting it, this one is big'],
  [45, 'a big file. still going'],
];

function working(site) {
  setState('working', 'filing-1');
  play('fetching');
  let longWait = false;
  draw(`<h2><span class="spin" aria-hidden="true"></span>on it.</h2>
    <p class="meta"><span id="stage"></span> <span id="secs" aria-live="off"></span></p>
    <div class="acts"><button type="button" class="linkish" id="cancel">cancel</button></div>`);
  $('#cancel').onclick = cancel;
  const began = Date.now();
  const tick = () => {
    const t = (Date.now() - began) / 1000;
    const text = STAGES.filter(([at]) => t >= at)
      .pop()[1]
      .replace('{site}', site);
    if ($('#stage').textContent !== `${text}.`) $('#stage').textContent = `${text}.`;
    $('#secs').textContent = `${Math.floor(t)} s`;
    if (t >= 45 && !longWait) {
      longWait = true;
      play('still');
    }
  };
  tick();
  timer = setInterval(tick, 500);
}

const COPY = {
  BAD_URL: ['that link looks off.', 'think'],
  BAD_REQUEST: ["that trim doesn't work.", 'think'],
  CONTENT_GONE: ["it's gone.", 'failed'],
  TOO_LARGE: ["it's too big.", 'failed'],
  TIMED_OUT: ["the site didn't answer.", 'shrug'],
  VERIFICATION_FAILED: ["cloudflare couldn't check this browser.", 'think'],
  VERIFY_BLOCKED: ["the check didn't load.", 'think'],
  VERIFY_SLOW: ['the check is stuck.', 'think'],
  OFFLINE: ['gronka is asleep.', 'asleep'],
};
const FINAL = [
  'CONTENT_GONE',
  'GEO_BLOCKED',
  'AGE_RESTRICTED',
  'FILE_NOT_FOUND',
  'FILE_FORBIDDEN',
  'TOO_LARGE',
];

function showError(error) {
  stopTimer();
  job = null;
  const { code, status } = error;
  // the same code with another status means the site is limiting gronka
  if (code === 'RATE_LIMITED' && status === 429) return countdown(error);
  const refused = status >= 400 && status < 500;
  // a download slower than 80 s has already answered 200 by the time it fails
  const upstream = status === 502 || status === 200;
  const [title, penguin] = COPY[code] ?? [
    refused ? "can't do that one." : upstream ? "couldn't get it." : 'something broke on our side.',
    'failed',
  ];
  setState('error', penguin);
  if (penguin === 'failed') play('nope');
  const again = code === 'VERIFICATION_FAILED' || !(refused || FINAL.includes(code));
  const trim = code === 'BAD_REQUEST' || code === 'TOO_LARGE';
  const message = error instanceof ApiError ? error.message : 'something broke here. try again.';
  draw(`<h2>${esc(title)}</h2><p class="say">${esc(message)}</p>
    <div class="acts">${again ? `<button type="button" class="btn" id="again">try again</button>` : ''}
    ${trim ? `<button type="button" class="btn" id="retrim">set trim times</button>` : ''}
    <button type="button" class="btn line" id="other">another link</button></div>`);
  $('#again')?.addEventListener('click', () => start());
  $('#retrim')?.addEventListener('click', () => {
    idle();
    $('#more').open = true;
    $('#start').focus();
  });
  $('#other').onclick = another;
  (code === 'BAD_URL' ? input : panel.querySelector('button')).focus();
}

function countdown(error) {
  const total = Math.min(Math.max(error.retryAfter ?? 60, 1), 3600);
  const until = Date.now() + total * 1000;
  setState('wait', 'slow');
  draw(`<h2>slow down a little.</h2><p class="say">${esc(error.message)}</p><p class="clock" id="clock" role="timer"></p>
    <div class="bar ink wait"><i id="fill"></i></div>
    <div class="acts"><button type="button" class="linkish" id="cancel">never mind</button></div>`);
  $('#cancel').onclick = cancel;
  const tick = () => {
    const left = Math.ceil((until - Date.now()) / 1000);
    if (left <= 0) return idle();
    const m = Math.floor(left / 60);
    $('#clock').textContent = m ? `${m}:${String(left % 60).padStart(2, '0')}` : `${left} s`;
    $('#fill').style.width = `${100 * (1 - left / total)}%`;
  };
  tick();
  timer = setInterval(tick, 1000);
}

function body() {
  const out = { url: firstUrl(input.value), mode: form.mode.value };
  if (out.url) input.value = out.url;
  if ($('#start').value.trim()) out.start = $('#start').value.trim();
  if ($('#end').value.trim()) out.end = $('#end').value.trim();
  return out;
}

function prefetchLibav() {
  if (navigator.connection?.saveData) return;
  // a plain fetch, not <link rel=prefetch>: cloudflare answers a prefetch it hasn't cached with a 503
  for (const file of ['libav-6.8.7.1-remux-cli.wasm.mjs', 'libav-6.8.7.1-remux-cli.wasm.wasm'])
    fetch(`/_libav/${file}`, { priority: 'low' }).catch(() => {});
  prefetchLibav.done = true;
}

async function start(request = body()) {
  stopTimer();
  job?.abort();
  if (!request.url) {
    return showError(new ApiError('BAD_URL', 'paste a whole link, starting with https.', 400));
  }
  $('.toast')?.remove(); // nothing may cover the turnstile widget
  const controller = (job = new AbortController());
  job.url = request.url;
  // The check runs on page load, so a token is normally waiting and this screen never shows.
  if (!turnstileReady('download')) {
    setState('verifying', 'verify');
    draw(
      `<h2><span class="spin" aria-hidden="true"></span>one sec.</h2><p class="meta">cloudflare is checking you're a person.</p>
      <div class="acts"><button type="button" class="linkish" id="cancel">cancel</button></div>`
    );
    $('#cancel').onclick = cancel;
  }
  if (request.mode === 'auto' && !prefetchLibav.done) prefetchLibav();
  try {
    request.turnstile = await turnstileToken('download', controller.signal);
    if (controller.signal.aborted) return;
    working(siteOf(request.url));
    const result = await api('/v1/download', {
      method: 'POST',
      body: request,
      signal: controller.signal,
    });
    stopTimer();
    asleep.hidden = true;
    await deliver(result, request, controller.signal);
  } catch (error) {
    if (error.name !== 'AbortError' && !controller.signal.aborted) showError(error);
  }
}

const LANE_NOTE = {
  direct: site => `straight from ${site}. gronka never touched it.`,
  worker: () => 'passed through. gronka kept nothing.',
  r2: () => 'this link works for an hour. then the file goes.',
};

const randomName = ext => `${window.crypto.randomUUID().replaceAll('-', '')}${ext}`;

function nameOf(file) {
  if (file.filename) return file.filename;
  try {
    const last = new URL(file.url).pathname.split('/').pop();
    if (/\.\w{2,4}$/.test(last)) return decodeURIComponent(last);
  } catch {
    // not a parseable url, fall through to a generic name
  }
  file.filename = randomName(file.type === 'image' || file.type === 'photo' ? '.jpg' : '.mp4');
  return file.filename;
}

async function fetchWithProgress(url, onBytes, signal) {
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error(`http ${res.status}`);
  const total = Number(res.headers.get('content-length')) || null;
  const reader = res.body.getReader();
  const chunks = [];
  let got = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    got += value.length;
    onBytes(got, total);
  }
  return new Blob(chunks, { type: res.headers.get('content-type') || '' });
}

async function saveOne(file, lane, onBytes = () => {}) {
  // An attachment link downloads by navigation; a fetched blob is dropped by iOS once the tap is ~1s old.
  const link = lane === 'direct' ? file.save : file.url;
  if (link) {
    const a = document.createElement('a');
    a.href = link;
    a.rel = 'noreferrer';
    a.click();
    return true;
  }
  try {
    save(await fetchWithProgress(file.url, onBytes), nameOf(file));
    return true;
  } catch {
    return false;
  }
}

// The panel's text is small next to a playing video; this says the file landed, big, for a moment.
function savedToast(name, size) {
  $('.toast')?.remove();
  const el = document.createElement('div');
  el.className = 'toast';
  el.setAttribute('role', 'status');
  el.innerHTML = `${icon('download')}<span><b>saved to downloads</b><span class="file">${esc(name)}${size ? ` · ${mb(size)}` : ''}</span></span>`;
  document.body.append(el);
  setTimeout(() => el.classList.add('out'), 4500);
  el.addEventListener('animationend', e => e.animationName === 'toast-out' && el.remove());
}

const fileRow = (name, size, source) =>
  `<div class="file">${icon('download')}<div><p class="name">${esc(name)}</p>
    <p class="meta">${[size && mb(size), source && `from ${esc(source)}`].filter(Boolean).join(' · ')}</p></div></div>`;

const savedLine = el => {
  el.classList.add('ok');
  el.innerHTML = `${icon('check')}saved to your downloads`;
};

const openLink = (url, text) =>
  `<a class="btn line small" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${text}</a>`;

async function deliver(result, request, signal) {
  const site = siteOf(request.url);
  if (result.merge) return merge(result, request, signal);
  if (result.files.length > 1) return picker(result, site, signal);
  const file = result.files[0];
  const name = nameOf(file);
  setState('done', 'got-1');
  play('gotit', { then: () => play('party', { times: 2, then: 'done' }) });
  draw(`${fileRow(name, file.size, site)}<p class="status" id="saving">ready. press save file.</p>
    <div class="acts"><button type="button" class="btn" id="save">${icon('download')}save file</button>
    <button type="button" class="btn line small" id="copy">${icon('copy')}copy link</button>
    ${navigator.share ? `<button type="button" class="btn line small" id="share">${icon('share')}share</button>` : ''}
    <button type="button" class="linkish" id="other">another link</button></div>
    <p class="note">${esc(result.note ?? LANE_NOTE[file.save ? 'worker' : result.lane](site))}</p>`);
  const saving = $('#saving');
  const button = $('#save');
  let bytes;
  const run = () =>
    saveOne(file, result.lane, (got, total) => {
      bytes = got;
      saving.textContent = total ? `saving ${mb(got)} of ${mb(total)}` : `saving ${mb(got)}`;
    }).then(saved => {
      if (saved) {
        savedLine(saving);
        savedToast(name, file.size ?? bytes);
        return;
      }
      saving.textContent = 'this site blocks direct saving. open the file and save it there.';
      button.replaceWith(
        Object.assign(document.createElement('span'), {
          innerHTML: openLink(file.url, `${icon('share')}open file`),
        })
      );
    });
  button.onclick = run;
  $('#copy').onclick = () => copyTo($('#copy'), file.url);
  $('#share')?.addEventListener('click', () =>
    navigator.share({ url: file.url, title: name }).catch(() => {})
  );
  $('#other').onclick = another;
  // A slow answer loses the click's user activation, and the browser would block the save.
  if (navigator.userActivation?.isActive ?? true) run();
  else button.focus();
}

function picker(result, site, signal) {
  setState('picker', 'think');
  const tiles = result.files
    .map((file, i) => {
      const type = file.type ?? '';
      const thumb = /video|gif/.test(type)
        ? `<video class="thumb" src="${esc(file.url)}#t=0.1" preload="metadata" muted playsinline></video>`
        : /image|photo/.test(type) || /\.(jpe?g|png|webp|gif|avif)(\?|$)/i.test(file.url)
          ? `<img class="thumb" src="${esc(file.url)}" alt="" loading="lazy" referrerpolicy="no-referrer" />`
          : `<span class="thumb none">${icon('download')}</span>`;
      return `<label class="tile"><input type="checkbox" checked value="${i}" aria-label="file ${i + 1}, ${esc(nameOf(file))}" />
        <span class="tick">${icon('check')}</span><span class="ink">${thumb}</span>
        <span class="cap"><span>${i + 1}</span><span>${esc(nameOf(file).split('.').pop())}</span></span></label>`;
    })
    .join('');
  draw(`<h2>${result.files.length} files in this one.</h2><p class="say">pick the ones you want. ${esc(LANE_NOTE[result.files[0].save ? 'worker' : result.lane](site))}</p>
    <div class="grid" id="grid">${tiles}</div><p class="meta" id="saving"></p>
    <div class="acts"><button type="button" class="btn" id="some"></button>
    <button type="button" class="btn line small" id="all">${icon('download')}all ${result.files.length}</button>
    <button type="button" class="linkish" id="other">another one</button></div>`);
  for (const el of panel.querySelectorAll('.thumb')) {
    el.addEventListener('error', () =>
      el.replaceWith(
        Object.assign(document.createElement('span'), {
          className: 'thumb none',
          innerHTML: icon('download'),
        })
      )
    );
  }
  const boxes = [...panel.querySelectorAll('.tile input')];
  let saving = false;
  const label = () => {
    const n = boxes.filter(box => box.checked).length;
    $('#some').innerHTML = `${icon('download')}save ${n} file${n === 1 ? '' : 's'}`;
    $('#some').disabled = saving || n === 0;
    $('#all').disabled = saving;
    $('#all').hidden = n === boxes.length;
  };
  boxes.forEach(box => (box.onchange = label));
  label();
  const saveMany = async picked => {
    const failed = [];
    saving = true;
    label();
    for (const [n, i] of picked.entries()) {
      $('#saving').textContent = `saving ${n + 1} of ${picked.length}`;
      if (!(await saveOne(result.files[i], result.lane))) failed.push(i);
      await new Promise(r => setTimeout(r, 700));
      if (signal.aborted) return;
    }
    saving = false;
    label();
    pose(failed.length ? 'think' : 'done');
    if (failed.length < picked.length) {
      const n = picked.length - failed.length;
      savedToast(n === 1 ? nameOf(result.files[picked[0]]) : `${n} files`);
    }
    $('#saving').innerHTML = failed.length
      ? `${failed.length === picked.length ? 'this site' : `${failed.length} of these`} won't let the page save directly. open and save:
        <span class="acts">${failed.map(i => openLink(result.files[i].url, `open ${i + 1}`)).join('')}</span>`
      : 'saved. check your downloads.';
  };
  $('#some').onclick = () =>
    saveMany(boxes.filter(box => box.checked).map(box => Number(box.value)));
  $('#all').onclick = () => saveMany(boxes.map(box => Number(box.value)));
  $('#other').onclick = another;
}

async function merge(result, request, signal) {
  setState('working', 'filing-1');
  play('fetching');
  draw(`<h2>two parts, joining them here.</h2><p class="meta"><span id="stage">getting the parts</span><span id="count" aria-live="off"></span></p>
    <div class="bar ink"><i id="fill"></i></div><p class="note">this happens in your browser, nothing goes back to gronka.</p>
    <div class="acts"><button type="button" class="linkish" id="cancel">cancel</button></div>`);
  $('#cancel').onclick = cancel;
  const sizes = result.files.map(file => file.size ?? 0);
  const got = result.files.map(() => 0);
  const total = sizes.reduce((a, b) => a + b, 0);
  const show = () => {
    const sum = got.reduce((a, b) => a + b, 0);
    $('#count').textContent = total ? `, ${mb(sum)} of ${mb(total)}` : `, ${mb(sum)}`;
    if (total) $('#fill').style.width = `${Math.min(88, (88 * sum) / total)}%`;
  };
  try {
    const blobs = await Promise.all(
      result.files.map((file, i) =>
        fetchWithProgress(
          file.url,
          bytes => {
            got[i] = bytes;
            show();
          },
          signal
        )
      )
    );
    $('#stage').textContent = 'joining video and audio';
    $('#count').textContent = '';
    $('#fill').style.width = '94%';
    const { remux } = await import('/mux.js');
    const video = result.files.findIndex(file => file.kind === 'video');
    const v = video < 0 ? 0 : video;
    const out = await remux(blobs[v], blobs[1 - v], result.filename);
    if (signal.aborted) return;
    const name = result.filename || randomName('.mp4');
    deliverBlob(out, out.type === 'video/webm' ? name.replace(/\.\w+$/, '.webm') : name, request);
  } catch (error) {
    if (signal.aborted) return;
    console.warn('browser merge failed', error);
    start({ ...request, split: false });
  }
}

function deliverBlob(blob, filename, request) {
  setState('done', 'got-1');
  play('gotit', { then: () => play('party', { times: 2, then: 'done' }) });
  draw(`${fileRow(filename, blob.size, siteOf(request.url))}<p class="status" id="saving">ready. press save file.</p>
    <div class="acts"><button type="button" class="btn" id="save">${icon('download')}save file</button>
    <button type="button" class="linkish" id="other">another one</button></div>
    <p class="note">joined in your browser from ${esc(siteOf(request.url))}'s own files.</p>`);
  const keep = () => {
    save(blob, filename);
    savedLine($('#saving'));
    savedToast(filename, blob.size);
  };
  $('#save').onclick = keep;
  $('#other').onclick = another;
  if (navigator.userActivation?.isActive ?? true) keep();
  else $('#save').focus();
}

async function checkHealth() {
  const up = await online();
  asleep.hidden = up;
  if (!up && root.dataset.phase === 'idle') play('asleep');
  if (up && root.dataset.phase === 'idle') {
    stopFlip();
    pose(restPose());
  }
  return up;
}

form.addEventListener('submit', event => {
  event.preventDefault();
  if (!input.value.trim()) return input.focus();
  const busy = /working|verifying/.test(root.dataset.phase);
  if (busy && job?.url === firstUrl(input.value)) return;
  start();
});
$('.mode').addEventListener(
  'pointerover',
  () =>
    [...MODE_FRAMES.audio, ...MODE_FRAMES.mute].forEach(
      name => (new Image().src = `/p/${name}.svg`)
    ),
  { once: true }
);
form.addEventListener('change', event => {
  if (event.target.name === 'mode') playMode(event.target.value);
});
warmTurnstile();
const intent = () => {
  for (const name of [
    'verify',
    ...FLIPS.fetching[0],
    ...FLIPS.gotit[0],
    'nope-1',
    'nope-2',
    'shrug',
    'done',
    'failed',
    'think',
    'slow',
    ...MODE_FRAMES.audio,
    ...MODE_FRAMES.mute,
  ])
    new Image().src = `/p/${name}.svg`;
};
input.addEventListener('focus', intent, { once: true });
// A new link after a result or an error brings the download button back.
const freshLink = () => /^(done|error|picker)$/.test(root.dataset.phase) && idle();
input.addEventListener('input', freshLink);
input.addEventListener('paste', event => {
  const url = firstUrl(event.clipboardData.getData('text'));
  if (!url) return;
  event.preventDefault();
  input.value = url;
  freshLink();
});

if (navigator.clipboard?.readText) {
  $('#paste').hidden = false;
  $('#paste').onclick = async () => {
    intent();
    try {
      const url = firstUrl(await navigator.clipboard.readText());
      if (!url) {
        stopFlip();
        pose('clipboard');
        setTimeout(() => root.dataset.phase === 'idle' && pose(restPose()), 2500);
        return;
      }
      input.value = url;
      start();
    } catch {
      input.focus();
    }
  };
}

document.addEventListener('keydown', event => {
  const typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName);
  if (event.key === '/' && !typing) {
    event.preventDefault();
    input.focus();
  } else if (event.key === 'Escape' && root.dataset.phase !== 'idle') {
    idle();
    input.focus();
  } else if (event.key === 'Escape' && document.activeElement === input) {
    input.value = '';
  }
});

if (!reduceMotion) {
  const turb = document.querySelector('#wobble feTurbulence');
  let seed = 0;
  setInterval(() => {
    if (/working|verifying/.test(root.dataset.phase))
      turb.setAttribute('seed', 3 + (seed = (seed + 1) % 3));
  }, 140);
}

let hash = location.hash.slice(1);
try {
  hash = decodeURIComponent(hash);
} catch {
  // a stray % in it: take the hash as it is
}
const prefill = firstUrl(new URLSearchParams(location.search).get('u') || hash);
if (prefill) {
  input.value = prefill;
  history.replaceState(null, '', location.pathname);
  intent();
  start();
} else {
  checkHealth().then(up => {
    if (up && root.dataset.phase === 'idle' && document.activeElement !== input)
      play('wave', { then: restPose() });
  });
}
scheduleActivity();
input.addEventListener('focus', () => {
  if (root.dataset.phase === 'idle' && asleep.hidden) {
    stopFlip();
    pose(restPose());
  }
});
