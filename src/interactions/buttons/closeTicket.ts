import { ButtonInteraction, TextChannel } from 'discord.js';
import { ticketService } from '../../features/tickets/ticket.service';
import { safeReply, safeDeferReply } from '../../utils/discord';

/**
 * Handler pour le bouton "Fermer le ticket"
 */
export async function handleCloseTicket(interaction: ButtonInteraction): Promise<void> {
  const channel = interaction.channel as TextChannel;

  if (!channel) {
    await safeReply(interaction, '❌ Impossible de trouver le salon.');
    return;
  }

  // Vérifier que c'est bien un salon de ticket
  const ticketInfo = ticketService.getTicketByChannel(channel.id);
  if (!ticketInfo) {
    await safeReply(interaction, '❌ Ce salon n\'est pas un ticket actif.');
    return;
  }

  // Envoyer la confirmation
  await interaction.deferUpdate();
  await ticketService.sendCloseConfirmation(channel);
}

/**
 * Handler pour le bouton "Confirmer la fermeture"
 */
export async function handleConfirmClose(interaction: ButtonInteraction): Promise<void> {
  const channel = interaction.channel as TextChannel;

  if (!channel) {
    await safeReply(interaction, '❌ Impossible de trouver le salon.');
    return;
  }

  // Vérifier que c'est bien un salon de ticket
  const ticketInfo = ticketService.getTicketByChannel(channel.id);
  if (!ticketInfo) {
    await safeReply(interaction, '❌ Ce salon n\'est pas un ticket actif.');
    return;
  }

  await interaction.deferUpdate();

  // Fermer le ticket
  await ticketService.closeTicket(channel, interaction.user);
}

/**
 * Handler pour le bouton "Annuler la fermeture"
 */
export async function handleCancelClose(interaction: ButtonInteraction): Promise<void> {
  // Supprimer le message de confirmation
  try {
    await interaction.message.delete();
  } catch (error) {
    console.error('Erreur lors de la suppression du message de confirmation:', error);
  }

  await safeReply(interaction, '✅ Fermeture annulée.', false);
}
