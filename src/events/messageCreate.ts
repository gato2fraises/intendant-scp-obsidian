import { Message, TextChannel } from 'discord.js';
import { config } from '../config';
import { ticketService } from '../features/tickets/ticket.service';

/**
 * Handler pour l'événement messageCreate
 * Capture le premier message dans un ticket pour la classification
 */
export async function handleMessageCreate(message: Message): Promise<void> {
  // Ignorer les messages de bots
  if (message.author.bot) return;

  // Vérifier que le message est dans un salon texte
  const channel = message.channel;
  if (!channel.isTextBased() || channel.isDMBased()) return;

  const textChannel = channel as TextChannel;

  // Vérifier que le salon est dans la catégorie des tickets
  if (textChannel.parentId !== config.TICKETS_CATEGORY_ID) return;

  // Ignorer si c'est le salon d'ouverture de tickets
  if (textChannel.id === config.TICKET_OPENER_CHANNEL_ID) return;

  // Traiter le message comme potentiel premier message de ticket
  await ticketService.processFirstMessage(textChannel, message.content, message.author.id);
}
