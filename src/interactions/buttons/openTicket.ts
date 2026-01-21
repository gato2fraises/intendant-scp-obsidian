import { ButtonInteraction, TextChannel } from 'discord.js';
import { ticketService } from '../../features/tickets/ticket.service';
import { safeReply, safeDeferReply, channelMention } from '../../utils/discord';
import { Messages, BUTTON_COOLDOWN_MS } from '../../constants';

// Map pour le rate limiting
const cooldowns = new Map<string, number>();

/**
 * Handler pour le bouton "Ouvrir un ticket"
 */
export async function handleOpenTicket(interaction: ButtonInteraction): Promise<void> {
  const userId = interaction.user.id;

  // Vérifier le cooldown
  const lastClick = cooldowns.get(userId);
  const now = Date.now();

  if (lastClick && now - lastClick < BUTTON_COOLDOWN_MS) {
    const remainingSeconds = Math.ceil((BUTTON_COOLDOWN_MS - (now - lastClick)) / 1000);
    await safeReply(
      interaction,
      `⏳ Veuillez patienter ${remainingSeconds} seconde(s) avant de réessayer.`
    );
    return;
  }

  // Mettre à jour le cooldown
  cooldowns.set(userId, now);

  // Nettoyer les anciens cooldowns périodiquement
  if (cooldowns.size > 1000) {
    const threshold = now - BUTTON_COOLDOWN_MS * 2;
    for (const [id, time] of cooldowns) {
      if (time < threshold) cooldowns.delete(id);
    }
  }

  // Vérifier si l'utilisateur a déjà un ticket ouvert
  if (ticketService.hasOpenTicket(userId)) {
    await safeReply(interaction, `❌ ${Messages.TICKET_ALREADY_OPEN}`);
    return;
  }

  // Différer la réponse car la création peut prendre du temps
  await safeDeferReply(interaction);

  try {
    // Créer le ticket
    const guild = interaction.guild;
    if (!guild) {
      await interaction.followUp({
        content: '❌ Cette commande doit être utilisée dans un serveur.',
        ephemeral: true,
      });
      return;
    }

    const channel = await ticketService.createTicket(interaction.user, guild);

    // Confirmer la création
    await interaction.followUp({
      content: Messages.TICKET_CREATED(channelMention(channel.id)),
      ephemeral: true,
    });
  } catch (error) {
    console.error('Erreur lors de la création du ticket:', error);

    if (error instanceof Error && error.message === 'USER_HAS_OPEN_TICKET') {
      await interaction.followUp({
        content: `❌ ${Messages.TICKET_ALREADY_OPEN}`,
        ephemeral: true,
      });
    } else {
      await interaction.followUp({
        content: '❌ Une erreur est survenue lors de la création du ticket. Veuillez réessayer.',
        ephemeral: true,
      });
    }
  }
}
