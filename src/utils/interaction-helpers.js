import { MessageFlags, MessageFlagsBitField } from 'discord.js';
import { createLogger } from './logger.js';

const logger = createLogger('interaction-helpers');

// discord.js aborts any request at 15s by default, which cuts attachment uploads off on a slow route.
export const DISCORD_REST_TIMEOUT_MS = 90_000;

export async function safeInteractionReply(interaction, options) {
  if (interaction.replied || interaction.deferred) {
    logger.debug(`Interaction already responded to, cannot reply`);
    return false;
  }

  try {
    await interaction.reply(options);
    return true;
  } catch (error) {
    // Handle expired interactions (code 10062) or already acknowledged (code 40060)
    if (error.code === 10062 || error.code === 40060) {
      logger.debug(`Interaction expired or already acknowledged when replying: ${error.message}`);
    } else {
      logger.error(`Failed to reply to interaction:`, error);
    }
    return false;
  }
}

// Safely edit a Discord interaction reply, handling expired/already-acknowledged interactions
export async function safeInteractionEditReply(interaction, options) {
  interaction.deliveryError = null;
  if (!interaction.replied && !interaction.deferred) {
    logger.debug(`Interaction not yet responded to, cannot edit reply`);
    return false;
  }

  const MAX_RETRIES = 3;
  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      const message = await interaction.editReply(options);
      return message;
    } catch (error) {
      interaction.deliveryError = error;
      // Handle expired interactions (code 10062) or already acknowledged (code 40060) - no retry
      if (error.code === 10062 || error.code === 40060) {
        logger.debug(
          `Interaction expired or already acknowledged when editing reply: ${error.message}`
        );
        return false;
      }

      // Retry on socket/network errors (e.g. UND_ERR_SOCKET "other side closed")
      // Discord closes idle HTTP connections after ~15-30s; a retry opens a fresh connection
      if (
        ['UND_ERR_SOCKET', 'UND_ERR_CONNECT_TIMEOUT', 'ECONNRESET', 'ETIMEDOUT'].includes(
          error.code ?? error.cause?.code
        ) &&
        attempt < MAX_RETRIES
      ) {
        logger.warn(
          `Socket error on attempt ${attempt}/${MAX_RETRIES} when editing reply, retrying in ${attempt}s...`
        );
        await new Promise(resolve => setTimeout(resolve, attempt * 1000));
        continue;
      }

      logger.error(`Failed to edit interaction reply:`, error);
      return false;
    }
  }

  return false;
}

// Safely follow up on a Discord interaction, handling expired/already-acknowledged interactions
export async function safeInteractionFollowUp(interaction, options) {
  interaction.deliveryError = null;
  if (!interaction.replied && !interaction.deferred) {
    logger.debug(`Interaction not yet responded to, cannot follow up`);
    return false;
  }

  try {
    const message = await interaction.followUp(options);
    return message;
  } catch (error) {
    interaction.deliveryError = error;
    // Handle expired interactions (code 10062) or already acknowledged (code 40060)
    if (error.code === 10062 || error.code === 40060) {
      logger.debug(
        `Interaction expired or already acknowledged when following up: ${error.message}`
      );
    } else {
      logger.error(`Failed to follow up on interaction:`, error);
    }
    return false;
  }
}

// Discord waits 3 s, and a dead pooled connection hangs for the whole REST timeout.
const ACK_RESEND_MS = 500;

async function deferInTime(interaction, options) {
  const first = interaction.deferReply(options);
  const answered = await Promise.race([
    first.then(() => true),
    new Promise(resolve => setTimeout(resolve, ACK_RESEND_MS, false)),
  ]);
  if (answered) return;
  const acknowledged = error => {
    // The other request arrived and only its answer is missing.
    if (error.code !== 40060) throw error;
    interaction.deferred = true;
    interaction.ephemeral = new MessageFlagsBitField(options.flags).has(MessageFlags.Ephemeral);
  };
  const both = [first, interaction.deferReply(options)].map(sent => sent.catch(acknowledged));
  await Promise.any(both).catch(({ errors }) => {
    throw errors[1];
  });
}

export async function safeInteractionDeferReply(interaction, options = {}) {
  if (interaction.replied || interaction.deferred) {
    logger.debug(`Interaction already responded to, cannot defer reply`);
    return false;
  }

  const sentAt = Date.now();
  try {
    await deferInTime(interaction, options);
    return true;
  } catch (error) {
    interaction.deliveryError = error;
    if (error.code === 10062) {
      const age = `arrived ${interaction.receivedAt - interaction.createdTimestamp} ms old, deferred at ${sentAt - interaction.createdTimestamp} ms, refused after ${Date.now() - sentAt} ms`;
      error.trail = [{ step: 'acknowledge', error: age }];
      logger.warn(`Discord expired the interaction before it was acknowledged (${age})`);
    } else if (error.code === 40060) {
      logger.debug(
        `Interaction expired or already acknowledged when deferring reply: ${error.message}`
      );
    } else {
      logger.error(`Failed to defer interaction reply:`, error);
    }
    return false;
  }
}
