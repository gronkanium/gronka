import { test } from 'bun:test';
import assert from 'node:assert';
import { commands } from '../../src/register-commands.js';

test('every command is available to server installs and user installs', () => {
  for (const command of commands) {
    assert.deepStrictEqual(command.integration_types, [0, 1], command.name);
  }
});
