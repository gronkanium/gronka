import {
  $,
  ApiError,
  api,
  copyTo,
  icon,
  turnstileReady,
  turnstileToken,
  warmTurnstile,
} from '/common.js';

// Same shape as parseApiKey in src/web/keys.js, found inside whatever was pasted around it.
const KEY = /\bgk_[0-9a-hjkmnp-tv-z]{8}_[\w-]{43}[0-9a-f]{8}(?![\w-])/;
const NEW_HINT = 'save it somewhere safe, like a password manager.';
const OLD_HINT = 'it stops working at once.';

const view = $('#view');
view.innerHTML = `<h1 tabindex="-1">api key</h1>
  <p class="lede">for scripts using the api. the page doesn't need one. no account, no email: gronka keeps only a keyed hash of the key, so it is shown once and can't be recovered.</p>
  <div class="cards">
    <div class="card ink"><h2>new key</h2>
      <label class="label" for="new">your key</label>
      <span class="ink field"><input id="new" readonly disabled autocomplete="off" placeholder="shows up here, once" aria-describedby="new-msg" /></span>
      <button type="button" class="btn" id="create">${icon('key')}get a key</button>
      <button type="button" class="btn" id="copy" hidden>${icon('copy')}copy key</button>
      <p class="note" id="new-msg" role="status">${NEW_HINT}</p></div>
    <form class="card ink" id="revoke" novalidate><h2>revoke a key</h2>
      <label class="label" for="old">the key</label>
      <span class="ink field"><input id="old" autocomplete="off" spellcheck="false" placeholder="gk_..." aria-describedby="old-msg" /></span>
      <button type="submit" class="btn line" id="revoke-go">revoke</button>
      <p class="note" id="old-msg" role="status">${OLD_HINT}</p></form>
  </div>`;

const fresh = $('#new');
const old = $('#old');

const say = (where, text, bad = false) => {
  $(where).textContent = text;
  $(where).classList.toggle('err', bad);
};
const show = key => {
  fresh.value = key;
  fresh.disabled = !key;
  $('#create').hidden = Boolean(key);
  $('#copy').hidden = !key;
};
const busy = async (button, label, where, fn) => {
  const text = button.lastChild;
  const idle = text.textContent;
  button.disabled = true;
  text.textContent = label;
  try {
    await fn();
  } catch (error) {
    say(where, error.message, true);
  }
  button.disabled = false;
  text.textContent = idle;
  // Disabling or hiding a focused button drops keyboard focus to the top of the page.
  if ([document.body, button].includes(document.activeElement)) {
    (button.hidden ? $('#copy') : button).focus();
  }
};
const resetOld = () => {
  old.removeAttribute('aria-invalid');
  say('#old-msg', OLD_HINT);
};

view.addEventListener('pointerdown', () => warmTurnstile('key'), { once: true });
view.addEventListener('focusin', () => warmTurnstile('key'), { once: true });

$('#create').addEventListener('click', () =>
  busy($('#create'), 'getting a key...', '#new-msg', async () => {
    say(
      '#new-msg',
      turnstileReady('key')
        ? NEW_HINT
        : "cloudflare is checking you're a person. if a box shows up below, tick it."
    );
    const turnstile = await turnstileToken('key');
    say('#new-msg', NEW_HINT);
    show((await api('/v1/keys', { method: 'POST', body: { turnstile } })).key);
    say('#new-msg', 'shown once, so copy it now. a click selects all 63 characters.');
  })
);
$('#copy').addEventListener('click', () => copyTo($('#copy'), fresh.value));
fresh.addEventListener('click', () => fresh.select());

old.addEventListener('input', resetOld);
// The second half of a double click would submit the emptied field over "revoked".
$('#revoke-go').addEventListener('click', event => event.detail > 1 && event.preventDefault());
$('#revoke').addEventListener('submit', event => {
  event.preventDefault();
  resetOld();
  busy($('#revoke-go'), 'revoking...', '#old-msg', async () => {
    try {
      const key = old.value.match(KEY)?.[0];
      if (!key) {
        throw new ApiError(
          'UNAUTHORIZED',
          old.value.trim()
            ? 'not a whole key. it starts with gk_ and has 63 characters.'
            : 'paste the key first.'
        );
      }
      await api('/v1/keys', { method: 'DELETE', key });
      old.value = '';
      say('#old-msg', 'revoked. it stopped working at once.');
      if (key === fresh.value) {
        show('');
        say('#new-msg', NEW_HINT);
      }
    } catch (error) {
      if (error.code === 'UNAUTHORIZED') {
        old.setAttribute('aria-invalid', 'true');
        old.focus();
      }
      throw error;
    }
  });
});
