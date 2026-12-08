import { readInputModal } from '../commands/shared/input-modal.js';
import { submitConvertInput } from '../commands/convert.js';

export async function handleModalSubmit(interaction) {
  if (!interaction.isModalSubmit()) return;
  const input = readInputModal(interaction);
  if (input?.command === 'convert') return submitConvertInput(interaction, input);
}
