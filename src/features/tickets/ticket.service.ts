import {
  Guild,
  TextChannel,
  User,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  Colors,
} from 'discord.js';
import { config } from '../../config';
import { ButtonIds, Messages, CATEGORY_INFO } from '../../constants';
import { createTicketChannel, deleteChannel, safeSend, roleMention } from '../../utils/discord';
import { generateTicketId, formatTicketChannelName } from '../../utils/text';
import { ticketStore, TicketInfo } from './ticket.store';
import { classify, getRoleIdForCategory, ClassificationResult } from './classifier';

/**
 * Service de gestion des tickets
 */
export class TicketService {
  private readonly staffRoleIds: string[];

  constructor() {
    // Collecter tous les rôles staff pour les permissions
    this.staffRoleIds = [
      config.ROLE_DEV_ID,
      config.ROLE_MOD_ID,
      config.ROLE_ADMIN_ID,
    ];
    
    if (config.ROLE_SUPPORT_ID) {
      this.staffRoleIds.push(config.ROLE_SUPPORT_ID);
    }
  }

  /**
   * Vérifie si un utilisateur a déjà un ticket ouvert
   */
  hasOpenTicket(userId: string): boolean {
    return ticketStore.hasOpenTicket(userId);
  }

  /**
   * Récupère les informations d'un ticket par salon
   */
  getTicketByChannel(channelId: string): TicketInfo | undefined {
    return ticketStore.getByChannel(channelId);
  }

  /**
   * Crée un nouveau ticket pour un utilisateur
   */
  async createTicket(user: User, guild: Guild): Promise<TextChannel> {
    // Vérifier si l'utilisateur a déjà un ticket
    if (this.hasOpenTicket(user.id)) {
      throw new Error('USER_HAS_OPEN_TICKET');
    }

    const ticketId = generateTicketId();
    const channelName = formatTicketChannelName(user.username, ticketId);

    // Créer le salon
    const channel = await createTicketChannel(
      guild,
      config.TICKETS_CATEGORY_ID,
      channelName,
      user,
      this.staffRoleIds
    );

    // Enregistrer le ticket dans le store
    const ticketInfo: TicketInfo = {
      channelId: channel.id,
      userId: user.id,
      ticketId,
      createdAt: new Date(),
      isClassified: false,
    };
    ticketStore.add(ticketInfo);

    // Envoyer le message d'accueil
    await this.sendWelcomeMessage(channel, user);

    console.log(`✅ Ticket créé: ${ticketId} pour ${user.tag} dans #${channel.name}`);

    return channel;
  }

  /**
   * Envoie le message d'accueil dans un ticket
   */
  private async sendWelcomeMessage(channel: TextChannel, user: User): Promise<void> {
    const embed = new EmbedBuilder()
      .setColor(Colors.Blue)
      .setTitle('🎫 Nouveau Ticket')
      .setDescription(Messages.TICKET_WELCOME(user.username))
      .setFooter({ text: `Ticket ID: ${ticketStore.getByChannel(channel.id)?.ticketId}` })
      .setTimestamp();

    const closeButton = new ButtonBuilder()
      .setCustomId(ButtonIds.CLOSE_TICKET)
      .setLabel('Fermer le ticket')
      .setStyle(ButtonStyle.Danger)
      .setEmoji('🔒');

    const row = new ActionRowBuilder<ButtonBuilder>().addComponents(closeButton);

    await safeSend(channel, {
      content: `<@${user.id}>`,
      embeds: [embed],
      components: [row],
    });
  }

  /**
   * Classifie et traite le premier message d'un ticket
   */
  async processFirstMessage(channel: TextChannel, message: string, authorId: string): Promise<void> {
    const ticketInfo = ticketStore.getByChannel(channel.id);
    
    // Vérifications
    if (!ticketInfo) {
      console.warn(`⚠️ Ticket non trouvé pour le salon ${channel.id}`);
      return;
    }

    if (ticketInfo.userId !== authorId) {
      // Ce n'est pas l'auteur du ticket, ignorer
      return;
    }

    if (ticketInfo.isClassified) {
      // Déjà classifié, ignorer
      return;
    }

    // Classifier le message
    const result = classify(message);
    
    // Marquer comme classifié
    ticketStore.markAsClassified(channel.id);

    // Envoyer la notification
    await this.sendClassificationNotification(channel, result);

    console.log(`🏷️ Ticket ${ticketInfo.ticketId} classifié: ${result.category} (confiance: ${result.confidence})`);
  }

  /**
   * Envoie la notification de classification
   */
  private async sendClassificationNotification(
    channel: TextChannel,
    result: ClassificationResult
  ): Promise<void> {
    const categoryInfo = CATEGORY_INFO[result.category];
    const embed = new EmbedBuilder()
      .setColor(Colors.Green)
      .setTitle(`${categoryInfo.emoji} Ticket catégorisé`)
      .setDescription(
        `**Catégorie :** ${categoryInfo.label}\n` +
        `**Description :** ${categoryInfo.description}\n\n` +
        (result.matchedKeywords.length > 0 
          ? `🔍 **Mots-clés détectés :** ${result.matchedKeywords.join(', ')}`
          : '*(Aucun mot-clé spécifique détecté)*')
      )
      .setTimestamp();


    // Ping spécial pour pub/partenariat
    let content: string;
    // Correction du typage pour PARTENARIAT_PUB
    const { ExtendedTicketCategory } = require('./classifier');
    if (result.category === ExtendedTicketCategory.PARTENARIAT_PUB) {
      content = `${roleMention(require('../../constants').ROLE_PUB_PARTENARIAT_ID)} Un nouveau ticket pub/partenariat nécessite votre attention !`;
    } else {
      const roleId = getRoleIdForCategory(result.category, {
        dev: config.ROLE_DEV_ID,
        mod: config.ROLE_MOD_ID,
        admin: config.ROLE_ADMIN_ID,
        responsableDev: config.ROLE_RESPONSABLE_DEV_ID,
        responsableAnimation: config.ROLE_RESPONSABLE_ANIMATION_ID,
        responsableRoleplay: config.ROLE_RESPONSABLE_ROLEPLAY_ID,
        responsableStaff: config.ROLE_RESPONSABLE_STAFF_ID,
        support: config.ROLE_SUPPORT_ID || undefined,
      });
      content = roleId 
        ? `${roleMention(roleId)} Un nouveau ticket nécessite votre attention !`
        : '⚠️ Aucun rôle spécifique assigné - un membre du staff prendra en charge ce ticket.';
    }

    await safeSend(channel, {
      content,
      embeds: [embed],
    });
  }

  /**
   * Ferme un ticket
   */
  async closeTicket(channel: TextChannel, closedBy: User): Promise<void> {
    const ticketInfo = ticketStore.getByChannel(channel.id);
    
    if (!ticketInfo) {
      console.warn(`⚠️ Tentative de fermeture d'un ticket non trouvé: ${channel.id}`);
      return;
    }

    // Envoyer le message de fermeture
    const embed = new EmbedBuilder()
      .setColor(Colors.Red)
      .setTitle('🔒 Ticket fermé')
      .setDescription(Messages.TICKET_CLOSED(closedBy.username))
      .setTimestamp();

    await safeSend(channel, { embeds: [embed] });

    // Attendre un peu avant de supprimer
    await new Promise((resolve) => setTimeout(resolve, 5000));

    // Supprimer du store
    ticketStore.removeByChannel(channel.id);

    // Supprimer le salon
    await deleteChannel(channel);

    console.log(`🔒 Ticket ${ticketInfo.ticketId} fermé par ${closedBy.tag}`);
  }

  /**
   * Envoie le message de confirmation de fermeture
   */
  async sendCloseConfirmation(channel: TextChannel): Promise<void> {
    const embed = new EmbedBuilder()
      .setColor(Colors.Orange)
      .setTitle(Messages.CLOSE_CONFIRM_TITLE)
      .setDescription(Messages.CLOSE_CONFIRM_DESCRIPTION);

    const confirmButton = new ButtonBuilder()
      .setCustomId(ButtonIds.CONFIRM_CLOSE)
      .setLabel('Confirmer')
      .setStyle(ButtonStyle.Danger);

    const cancelButton = new ButtonBuilder()
      .setCustomId(ButtonIds.CANCEL_CLOSE)
      .setLabel('Annuler')
      .setStyle(ButtonStyle.Secondary);

    const row = new ActionRowBuilder<ButtonBuilder>().addComponents(confirmButton, cancelButton);

    await safeSend(channel, {
      embeds: [embed],
      components: [row],
    });
  }
}

// Export d'une instance singleton
export const ticketService = new TicketService();
