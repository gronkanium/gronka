// Copied from the browser that keeps the sessions logged in; update all three when it moves to a new
// Chrome, or one session shows as two devices. The "Not/A)Brand" entry changes with Chrome's version.
const CHROME = '159';

// For requests made without a login, or with a hand-exported cookie.
export const BROWSER_USER_AGENT = `Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${CHROME}.0.0.0 Safari/537.36`;

// For APIs and CDNs that refuse a browser User-Agent without a browser's TLS fingerprint.
export const BOT_USER_AGENT = 'gronka (+https://github.com/gronkanium/gronka)';

export const SESSION_USER_AGENT = `Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${CHROME}.0.0.0 Safari/537.36`;
export const SESSION_SEC_CH_UA = `"Google Chrome";v="${CHROME}", "Not/A)Brand";v="8", "Chromium";v="${CHROME}"`;
export const SESSION_SEC_CH_UA_PLATFORM = '"Linux"';
