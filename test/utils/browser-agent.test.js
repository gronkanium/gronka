import { test, describe } from 'bun:test';
import assert from 'node:assert';
import {
  BROWSER_USER_AGENT,
  SESSION_USER_AGENT,
  SESSION_SEC_CH_UA,
  SESSION_SEC_CH_UA_PLATFORM,
} from '../../src/utils/browser-agent.js';

const major = ua => /Chrome\/(\d+)\./.exec(ua)?.[1];

describe('browser identity', () => {
  test('the session client hints name the same Chrome as the user agent', () => {
    const brands = Object.fromEntries(
      [...SESSION_SEC_CH_UA.matchAll(/"([^"]+)";v="(\d+)"/g)].map(m => [m[1], m[2]])
    );
    assert.strictEqual(brands['Google Chrome'], major(SESSION_USER_AGENT));
    assert.strictEqual(brands.Chromium, major(SESSION_USER_AGENT));
  });

  test('the session platform hint matches the user agent', () => {
    assert.ok(SESSION_USER_AGENT.includes('Linux'));
    assert.strictEqual(SESSION_SEC_CH_UA_PLATFORM, '"Linux"');
  });

  test('logged-out requests claim the same Chrome version as the sessions', () => {
    assert.strictEqual(major(BROWSER_USER_AGENT), major(SESSION_USER_AGENT));
  });
});
