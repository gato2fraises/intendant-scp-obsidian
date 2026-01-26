import { ButtonInteraction } from 'discord.js';
import { ButtonIds } from '../../constants';
import { handleOpenTicket } from './openTicket';
import { handleCloseTicket, handleConfirmClose, handleCancelClose } from './closeTicket';
import { handleAcceptRules } from './acceptRules';

/**
 * Type pour les handlers de boutons
 */
type ButtonHandler = (interaction: ButtonInteraction) => Promise<void>;

/**
 * Map des handlers de boutons
 */
const buttonHandlers: Record<string, ButtonHandler> = {
  [ButtonIds.OPEN_TICKET]: handleOpenTicket,
  [ButtonIds.CLOSE_TICKET]: handleCloseTicket,
  [ButtonIds.CONFIRM_CLOSE]: handleConfirmClose,
  [ButtonIds.CANCEL_CLOSE]: handleCancelClose,
  [ButtonIds.ACCEPT_RULES]: handleAcceptRules,
};

/**
 * Route une interaction bouton vers le bon handler
 */
export async function handleButtonInteraction(interaction: ButtonInteraction): Promise<void> {
  const handler = buttonHandlers[interaction.customId];

  if (!handler) {
    console.warn(`⚠️ Handler non trouvé pour le bouton: ${interaction.customId}`);
    return;
  }

  try {
    await handler(interaction);
  } catch (error) {
    console.error(`❌ Erreur lors du traitement du bouton ${interaction.customId}:`, error);
    
    // Essayer de répondre à l'utilisateur
    try {
      if (!interaction.replied && !interaction.deferred) {
        await interaction.reply({
          content: '❌ Une erreur est survenue. Veuillez réessayer.',
          ephemeral: true,
        });
      }
    } catch {
      // Ignorer si on ne peut pas répondre
    }
  }
}
