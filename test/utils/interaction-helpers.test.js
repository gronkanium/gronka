import { test, describe } from 'bun:test';
import assert from 'node:assert';
import { MessageFlags } from 'discord.js';
import {
  safeInteractionReply,
  safeInteractionEditReply,
  safeInteractionDeferReply,
  safeInteractionFollowUp,
} from '../../src/utils/interaction-helpers.js';

describe('interaction helpers', () => {
  describe('safeInteractionReply', () => {
    test('returns false when interaction already replied', async () => {
      const interaction = {
        replied: true,
        deferred: false,
        reply: async () => {},
      };

      const result = await safeInteractionReply(interaction, { content: 'test' });
      assert.strictEqual(result, false, 'Should return false when already replied');
    });

    test('returns false when interaction already deferred', async () => {
      const interaction = {
        replied: false,
        deferred: true,
        reply: async () => {},
      };

      const result = await safeInteractionReply(interaction, { content: 'test' });
      assert.strictEqual(result, false, 'Should return false when already deferred');
    });

    test('handles expired interaction error (code 10062)', async () => {
      const interaction = {
        replied: false,
        deferred: false,
        reply: async () => {
          const error = new Error('Interaction expired');
          error.code = 10062;
          throw error;
        },
      };

      const result = await safeInteractionReply(interaction, { content: 'test' });
      assert.strictEqual(result, false, 'Should return false on expired interaction');
    });

    test('handles already acknowledged error (code 40060)', async () => {
      const interaction = {
        replied: false,
        deferred: false,
        reply: async () => {
          const error = new Error('Interaction already acknowledged');
          error.code = 40060;
          throw error;
        },
      };

      const result = await safeInteractionReply(interaction, { content: 'test' });
      assert.strictEqual(result, false, 'Should return false on already acknowledged');
    });

    test('returns true on successful reply', async () => {
      const interaction = {
        replied: false,
        deferred: false,
        reply: async () => {},
      };

      const result = await safeInteractionReply(interaction, { content: 'test' });
      assert.strictEqual(result, true, 'Should return true on successful reply');
    });
  });

  describe('safeInteractionEditReply', () => {
    test('returns false when interaction not yet responded to', async () => {
      const interaction = {
        replied: false,
        deferred: false,
        editReply: async () => {},
      };

      const result = await safeInteractionEditReply(interaction, { content: 'test' });
      assert.strictEqual(result, false, 'Should return false when not yet responded');
    });

    test('returns message on successful edit when interaction is replied', async () => {
      const mockMessage = { id: '123', content: 'test' };
      const interaction = {
        replied: true,
        deferred: false,
        editReply: async () => mockMessage,
      };

      const result = await safeInteractionEditReply(interaction, { content: 'test' });
      assert.strictEqual(result, mockMessage, 'Should return message on successful edit');
    });

    test('returns message on successful edit when interaction is deferred', async () => {
      const mockMessage = { id: '123', content: 'test' };
      const interaction = {
        replied: false,
        deferred: true,
        editReply: async () => mockMessage,
      };

      const result = await safeInteractionEditReply(interaction, { content: 'test' });
      assert.strictEqual(result, mockMessage, 'Should return message on successful edit');
    });

    test('handles expired interaction error (code 10062)', async () => {
      const interaction = {
        replied: true,
        deferred: false,
        editReply: async () => {
          const error = new Error('Interaction expired');
          error.code = 10062;
          throw error;
        },
      };

      const result = await safeInteractionEditReply(interaction, { content: 'test' });
      assert.strictEqual(result, false, 'Should return false on expired interaction');
    });

    test('handles already acknowledged error (code 40060)', async () => {
      const interaction = {
        replied: true,
        deferred: false,
        editReply: async () => {
          const error = new Error('Interaction already acknowledged');
          error.code = 40060;
          throw error;
        },
      };

      const result = await safeInteractionEditReply(interaction, { content: 'test' });
      assert.strictEqual(result, false, 'Should return false on already acknowledged');
    });
  });

  describe('safeInteractionDeferReply', () => {
    test('returns false when interaction already replied', async () => {
      const interaction = {
        replied: true,
        deferred: false,
        deferReply: async () => {},
      };

      const result = await safeInteractionDeferReply(interaction);
      assert.strictEqual(result, false, 'Should return false when already replied');
    });

    test('returns false when interaction already deferred', async () => {
      const interaction = {
        replied: false,
        deferred: true,
        deferReply: async () => {},
      };

      const result = await safeInteractionDeferReply(interaction);
      assert.strictEqual(result, false, 'Should return false when already deferred');
    });

    test('handles expired interaction error (code 10062)', async () => {
      const interaction = {
        replied: false,
        deferred: false,
        deferReply: async () => {
          const error = new Error('Interaction expired');
          error.code = 10062;
          throw error;
        },
      };

      const result = await safeInteractionDeferReply(interaction);
      assert.strictEqual(result, false, 'Should return false on expired interaction');
    });

    test('an expired defer records whether it arrived late or we answered late', async () => {
      const now = Date.now();
      const interaction = {
        replied: false,
        deferred: false,
        createdTimestamp: now - 3000,
        receivedAt: now - 2900,
        deferReply: async () => {
          throw Object.assign(new Error('Unknown interaction'), { code: 10062 });
        },
      };

      await safeInteractionDeferReply(interaction);
      const [step] = interaction.deliveryError.trail;
      assert.strictEqual(step.step, 'acknowledge');
      assert.match(step.error, /^arrived 100 ms old, deferred at 3\d{3} ms, refused after \d+ ms$/);
    });

    test('a defer stuck on a dead connection is sent again inside the 3 s window', async () => {
      let sent = 0;
      const interaction = {
        replied: false,
        deferred: false,
        deferReply: () => (++sent === 1 ? new Promise(() => {}) : Promise.resolve()),
      };
      const started = Date.now();
      assert.strictEqual(await safeInteractionDeferReply(interaction), true);
      assert.strictEqual(sent, 2);
      assert.ok(Date.now() - started < 2000);
    });

    test('a second defer Discord calls already acknowledged means the first one arrived', async () => {
      let sent = 0;
      const interaction = {
        replied: false,
        deferred: false,
        deferReply: () =>
          ++sent === 1
            ? new Promise(() => {})
            : Promise.reject(Object.assign(new Error('already acknowledged'), { code: 40060 })),
      };
      const options = { flags: MessageFlags.Ephemeral };
      assert.strictEqual(await safeInteractionDeferReply(interaction, options), true);
      assert.strictEqual(interaction.deferred, true);
      assert.strictEqual(interaction.ephemeral, true);
    });

    test('the first defer failing after the resend does not lose the one that lands', async () => {
      for (const error of [
        Object.assign(new Error('already acknowledged'), { code: 40060 }),
        Object.assign(new Error('other side closed'), { code: 'UND_ERR_SOCKET' }),
      ]) {
        let sent = 0;
        const interaction = {
          replied: false,
          deferred: false,
          deferReply: async () => {
            const first = ++sent === 1;
            await Bun.sleep(first ? 550 : 200);
            if (first) throw error;
          },
        };
        assert.strictEqual(await safeInteractionDeferReply(interaction), true);
      }
    });

    test('two refused defers report what Discord said', async () => {
      const refused = Object.assign(new Error('Unknown interaction'), { code: 10062 });
      const interaction = {
        replied: false,
        deferred: false,
        createdTimestamp: Date.now(),
        receivedAt: Date.now(),
        deferReply: () => Bun.sleep(550).then(() => Promise.reject(refused)),
      };
      assert.strictEqual(await safeInteractionDeferReply(interaction), false);
      assert.strictEqual(interaction.deliveryError, refused);
    });

    test('returns true on successful defer', async () => {
      const interaction = {
        replied: false,
        deferred: false,
        deferReply: async () => {},
      };

      const result = await safeInteractionDeferReply(interaction);
      assert.strictEqual(result, true, 'Should return true on successful defer');
    });
  });

  describe('safeInteractionFollowUp', () => {
    test('returns false when interaction not yet responded to', async () => {
      const interaction = {
        replied: false,
        deferred: false,
        followUp: async () => {},
      };

      const result = await safeInteractionFollowUp(interaction, { content: 'test' });
      assert.strictEqual(result, false, 'Should return false when not yet responded');
    });

    test('returns message on successful follow-up when interaction is replied', async () => {
      const mockMessage = { id: '123', content: 'test' };
      const interaction = {
        replied: true,
        deferred: false,
        followUp: async () => mockMessage,
      };

      const result = await safeInteractionFollowUp(interaction, { content: 'test' });
      assert.strictEqual(result, mockMessage, 'Should return message on successful follow-up');
    });

    test('handles expired interaction error (code 10062)', async () => {
      const interaction = {
        replied: true,
        deferred: false,
        followUp: async () => {
          const error = new Error('Interaction expired');
          error.code = 10062;
          throw error;
        },
      };

      const result = await safeInteractionFollowUp(interaction, { content: 'test' });
      assert.strictEqual(result, false, 'Should return false on expired interaction');
    });
  });
});
