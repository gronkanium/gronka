import { test, expect, describe, beforeAll } from 'bun:test';
import * as keys from '../../src/web/keys.js';
import { createHandler } from '../../src/web-server.js';
import {
  getPostgresConnection,
  setPostgresConnection,
} from '../../src/utils/database/connection.js';
import { ensureWebSchema } from '../../src/utils/database/web-keys-pg.js';

process.env.WEB_PEPPER ??= 'test-pepper-test-pepper-test-pepper-0123';

beforeAll(() => ensureWebSchema());

describe('web schema', () => {
  test('an account-era database loses its account data once and keeps its keys', async () => {
    const sql = getPostgresConnection();
    const { id } = await keys.createApiKey();
    await sql`CREATE TABLE web_accounts (id TEXT PRIMARY KEY)`;
    await sql`ALTER TABLE web_api_keys ADD COLUMN label TEXT`;
    await sql`DELETE FROM schema_migrations WHERE name = 'drop_web_accounts'`;
    const exists = async () =>
      (await sql`SELECT to_regclass('web_accounts') IS NOT NULL AS exists`)[0].exists;

    await ensureWebSchema();
    expect(await exists()).toBe(false);
    const [row] = await sql`SELECT * FROM web_api_keys WHERE id = ${id.slice(3)}`;
    expect(Object.keys(row).sort()).toEqual(['id', 'secret_hash']);

    await sql`CREATE TABLE web_accounts (id TEXT PRIMARY KEY)`;
    await ensureWebSchema();
    expect(await exists()).toBe(true);
    await sql`DROP TABLE web_accounts`;
    await keys.revokeApiKey(id.slice(3));
  });
});

describe('api keys', () => {
  test('a key verifies, a tampered one does not, and only its keyed hash is stored', async () => {
    const { id, key } = await keys.createApiKey();
    expect(key).toMatch(/^gk_[0-9a-z]{8}_[\w-]{43}[0-9a-f]{8}$/);
    const flipped = key.slice(0, 20) + (key[20] === 'a' ? 'b' : 'a') + key.slice(21);
    expect(keys.parseApiKey(flipped)).toBeNull();
    expect(await keys.verifyApiKey(key)).toBe(id.slice(3));
    expect(await keys.verifyApiKey(key.slice(0, -1) + 'x')).toBeNull();
    const sql = getPostgresConnection();
    const [row] = await sql`SELECT * FROM web_api_keys WHERE id = ${id.slice(3)}`;
    expect(Object.keys(row).sort()).toEqual(['id', 'secret_hash']);
    expect(row.secret_hash).not.toContain(keys.parseApiKey(key).secret);
    await keys.revokeApiKey(id.slice(3));
    expect(await keys.verifyApiKey(key)).toBeNull();
  });
});

describe('key routes', () => {
  const makeHandler = limits =>
    createHandler({
      verify: async token => token === 'ok',
      download: async job => ({ lane: 'direct', files: [{ url: job.url }] }),
      ...limits,
    });
  const shared = makeHandler();
  const call = (method, path, { body, auth, ip = '192.0.2.44', handle = shared } = {}) =>
    handle(
      new Request(`http://web${path}`, {
        method,
        headers: {
          'content-type': 'application/json',
          'cf-connecting-ip': ip,
          ...(auth !== undefined && { authorization: auth }),
        },
        body: body && JSON.stringify(body),
      })
    );
  const download = (auth, options) =>
    call('POST', '/v1/download', { auth, body: { url: 'https://x.com/a/status/1' }, ...options });
  const wrongKey = 'Bearer gk_00000000_' + 'a'.repeat(51);

  test('make a key, download with it, revoke it with itself', async () => {
    expect((await call('POST', '/v1/keys', { body: { turnstile: 'bad' } })).status).toBe(403);
    const made = await call('POST', '/v1/keys', { body: { turnstile: 'ok' } });
    expect(made.status).toBe(201);
    expect(made.headers.get('set-cookie')).toBeNull();
    const { key } = await made.json();

    expect(JSON.parse(await (await download(`Bearer ${key}`)).text()).lane).toBe('direct');
    expect((await download(wrongKey)).status).toBe(401);

    expect((await call('DELETE', '/v1/keys', { auth: 'Bearer nope' })).status).toBe(401);
    expect((await call('DELETE', '/v1/keys', { auth: `Bearer ${key}` })).status).toBe(200);
    expect((await download(`Bearer ${key}`)).status).toBe(401);
  });

  test('a missing key is asked for instead of called invalid', async () => {
    for (const auth of [undefined, '', 'Bearer', 'Bearer ', 'Basic abc']) {
      for (const res of [await call('DELETE', '/v1/keys', { auth }), await download(auth)]) {
        expect([auth, res.status, (await res.json()).error]).toEqual([
          auth,
          401,
          { code: 'UNAUTHORIZED', message: 'send your api key as a bearer token.' },
        ]);
      }
    }
    const wrong = await call('DELETE', '/v1/keys', { auth: wrongKey });
    expect((await wrong.json()).error.message).toBe('that api key is not valid.');
  });

  test('a valid key gets its whole quota', async () => {
    const { key } = await keys.createApiKey();
    const handle = makeHandler();
    const statuses = [];
    for (let i = 0; i < 51; i++)
      statuses.push((await download(`Bearer ${key}`, { handle })).status);
    expect(statuses).toEqual([...Array(50).fill(200), 429]);
  });

  test('only wrong keys use up the guess limit, and then every key from that ip waits', async () => {
    const { key } = await keys.createApiKey();
    const handle = makeHandler({ authLimit: 2 });
    const statusOf = async (auth, ip) => (await download(auth, { handle, ip })).status;
    for (const auth of [`Bearer ${key}`, `Bearer ${key}`, `Bearer ${key}`]) {
      expect(await statusOf(auth)).toBe(200);
    }
    for (const auth of ['', '', '']) expect(await statusOf(auth)).toBe(401);
    expect([await statusOf(wrongKey), await statusOf(wrongKey)]).toEqual([401, 401]);
    expect([await statusOf(wrongKey), await statusOf(`Bearer ${key}`)]).toEqual([429, 429]);
    const revoke = await call('DELETE', '/v1/keys', { auth: `Bearer ${key}`, handle });
    expect(revoke.status).toBe(429);
    expect(Number(revoke.headers.get('retry-after'))).toBeGreaterThan(590);
    expect(await statusOf(`Bearer ${key}`, '192.0.2.45')).toBe(200);
  });

  test('keys stacked on one ip share a ceiling, another ip is untouched', async () => {
    const handle = makeHandler({ ipLimit: 2, signupLimit: 2 });
    const made = await Promise.all([1, 2, 3].map(() => keys.createApiKey()));
    const statuses = [];
    for (const { key } of made) {
      for (let i = 0; i < 2; i++) {
        statuses.push((await download(`Bearer ${key}`, { handle })).status);
      }
    }
    expect(statuses).toEqual([200, 200, 200, 200, 429, 429]);
    const { key } = await keys.createApiKey();
    expect((await download(`Bearer ${key}`, { handle })).status).toBe(429);
    expect((await download(`Bearer ${key}`, { handle, ip: '192.0.2.46' })).status).toBe(200);
  });

  test('a key check while the database is down is a curated 500 and no wrong guess', async () => {
    const { key } = await keys.createApiKey();
    const handle = makeHandler({ authLimit: 1 });
    const revoke = () => call('DELETE', '/v1/keys', { auth: `Bearer ${key}`, handle });
    const sql = getPostgresConnection();
    setPostgresConnection(async () => {
      throw new Error('connect ECONNREFUSED postgres:5432');
    });
    try {
      const down = await revoke();
      expect(down.status).toBe(500);
      expect((await down.json()).error).toEqual({ code: 'INTERNAL', message: 'something broke.' });
    } finally {
      setPostgresConnection(sql);
    }
    expect((await revoke()).status).toBe(200);
  });

  test('the account routes are gone', async () => {
    for (const path of ['/v1/account', '/v1/session', '/v1/totp/setup']) {
      expect((await call('POST', path, { body: { turnstile: 'ok' } })).status).toBe(404);
    }
  });
});
