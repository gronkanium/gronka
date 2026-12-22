import { describe, test } from 'bun:test';
import assert from 'node:assert/strict';
import axios from 'axios';
import { Readable } from 'node:stream';
import { withJobDir } from '../../src/utils/media-file.js';
import {
  isGoogleDriveUrl,
  googleDriveFileId,
  googleDriveDownloadUrl,
  downloadGoogleDrive,
} from '../../src/utils/google-drive.js';

const id = '1LuUURO_7J7stf0u59TH7NykJLvnA-uoO';

describe('Google Drive file links', () => {
  test('reads the file id from every public file link form', () => {
    for (const url of [
      `https://drive.google.com/file/d/${id}/view?usp=sharing`,
      `https://drive.google.com/file/d/${id}`,
      `https://drive.google.com/file/u/0/d/${id}/view`,
      `https://drive.google.com/open?id=${id}`,
      `https://drive.google.com/uc?id=${id}&export=download`,
      `https://drive.usercontent.google.com/download?id=${id}`,
    ]) {
      assert.equal(googleDriveFileId(url), id, url);
    }
  });

  test('rejects folders, other google pages and lookalike hosts', () => {
    for (const url of [
      `https://drive.google.com/drive/folders/${id}`,
      'https://drive.google.com/file/d/short/view',
      `https://docs.google.com/document/d/${id}/edit`,
      `https://drive.google.com.evil.example/file/d/${id}/view`,
      `https://www.google.com/open?id=${id}`,
      `ftp://drive.google.com/file/d/${id}/view`,
      'invalid',
    ]) {
      assert.equal(isGoogleDriveUrl(url), false, url);
    }
  });

  test('downloads through the usercontent host, past the large-file virus check page', () => {
    assert.equal(
      googleDriveDownloadUrl(`https://drive.google.com/file/d/${id}/view?usp=drive_link`),
      `https://drive.usercontent.google.com/download?id=${id}&export=download&confirm=t`
    );
  });
});

describe('downloadGoogleDrive', () => {
  // Trimmed from the page Drive served for a 456 MB file on 2026-12-21.
  const virusPage = `<html><head><title>Google Drive - Virus scan warning</title></head><body>
    <form id="download-form" action="https://drive.usercontent.google.com/download" method="get">
    <input type="submit" id="uc-download-link" value="Download anyway"/>
    <input type="hidden" name="id" value="${id}"><input type="hidden" name="export" value="download">
    <input type="hidden" name="confirm" value="t"><input type="hidden" name="uuid" value="a9ef2d44-uuid">
    </form></body></html>`;
  const html = body => ({ headers: { 'content-type': 'text/html; charset=utf-8' }, body });
  const mp4 = { headers: { 'content-type': 'video/mp4' }, body: '\x00\x00\x00\x18ftypmp42' };

  const withDrive = async (answers, fn) => {
    const originalGet = axios.get;
    const calls = [];
    axios.get = async (url, options) => {
      calls.push(url);
      const { headers, body } = answers(url, calls.length);
      return {
        data: options.responseType === 'text' ? body : Readable.from([Buffer.from(body)]),
        headers,
      };
    };
    try {
      await withJobDir(() => fn(calls));
    } finally {
      axios.get = originalGet;
    }
  };
  const link = `https://drive.google.com/file/d/${id}/view`;

  test('a large file goes through the warning page with its own form, uuid included', () =>
    withDrive(
      url => (url.includes('uuid=') ? mp4 : html(virusPage)),
      async calls => {
        const file = await downloadGoogleDrive(link);
        assert.equal(file.contentType, 'video/mp4');
        const last = new URL(calls.at(-1));
        assert.equal(last.hostname, 'drive.usercontent.google.com');
        assert.equal(last.searchParams.get('uuid'), 'a9ef2d44-uuid');
        assert.equal(last.searchParams.get('confirm'), 't');
      }
    ));

  test('reads the page it already has: asking again can answer with the whole file', () =>
    withDrive(
      (url, call) => {
        if (url.includes('uuid=')) return mp4;
        if (call === 1) return html(virusPage);
        throw Object.assign(new Error('maxContentLength size of 2097152 exceeded'), {
          code: 'ERR_BAD_RESPONSE',
          config: { url },
        });
      },
      async calls => {
        const file = await downloadGoogleDrive(link);
        assert.equal(file.contentType, 'video/mp4');
        assert.equal(calls.length, 2);
      }
    ));

  test('a private file says it is not shared, and records the page it got', () =>
    withDrive(
      () => html('<html><title>Google Drive: Sign-in</title></html>'),
      async () => {
        const error = await downloadGoogleDrive(link).catch(e => e);
        assert.match(error.message, /not shared publicly/);
        assert.match(error.cause.message, /Sign-in/);
      }
    ));

  test('a file over its download quota says to try later, not that it is private', () =>
    withDrive(
      () =>
        html(
          '<html><title>Google Drive - Quota exceeded</title><p>Too many users have viewed or downloaded this file recently.</p></html>'
        ),
      async () => {
        const error = await downloadGoogleDrive(link).catch(e => e);
        assert.equal(error.code, 'RATE_LIMITED');
        assert.doesNotMatch(error.message, /not shared/);
        assert.match(error.cause.message, /Quota exceeded/);
      }
    ));
});
