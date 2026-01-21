import { Client, TextChannel, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, Colors, ComponentType } from 'discord.js';
import { config } from '../config';
import { ButtonIds, Messages } from '../constants';

/**
 * Handler pour l'événement ready
 * Appelé quand le bot est connecté et prêt
 */
export async function handleReady(client: Client<true>): Promise<void> {
  console.log(`✅ Bot connecté en tant que ${client.user.tag}`);
  console.log(`📊 Serveurs: ${client.guilds.cache.size}`);
  
  // Configurer le statut du bot
  client.user.setActivity('les tickets 🎫', { type: 3 }); // Type 3 = Watching

  // Vérifier et poster le message d'ouverture de ticket si nécessaire
  await ensureTicketOpenerMessage(client);
}

/**
 * S'assure que le message d'ouverture de ticket existe dans le salon dédié
 */
async function ensureTicketOpenerMessage(client: Client<true>): Promise<void> {
  try {
    const guild = client.guilds.cache.get(config.GUILD_ID);
    if (!guild) {
      console.warn(`⚠️ Serveur ${config.GUILD_ID} non trouvé`);
      return;
    }

    const channel = guild.channels.cache.get(config.TICKET_OPENER_CHANNEL_ID) as TextChannel | undefined;
    if (!channel) {
      console.warn(`⚠️ Salon d'ouverture de tickets ${config.TICKET_OPENER_CHANNEL_ID} non trouvé`);
      return;
    }

    // Vérifier si un message du bot avec le bouton existe déjà
    const messages = await channel.messages.fetch({ limit: 10 });
    const existingMessage = messages.find(
      (msg) => 
        msg.author.id === client.user.id && 
        msg.components.some((row) => 
          row.type === ComponentType.ActionRow &&
          row.components.some((comp) => 
            comp.type === ComponentType.Button && comp.customId === ButtonIds.OPEN_TICKET
          )
        )
    );

    if (existingMessage) {
      console.log(`ℹ️ Message d'ouverture de ticket déjà présent dans #${channel.name}`);
      return;
    }

    // Créer le message d'ouverture
    const embed = new EmbedBuilder()
      .setColor(Colors.Blue)
      .setTitle(Messages.TICKET_OPENER_TITLE)
      .setDescription(Messages.TICKET_OPENER_DESCRIPTION)
      .setFooter({ text: 'Support & Assistance' })
      .setTimestamp();

    const button = new ButtonBuilder()
      .setCustomId(ButtonIds.OPEN_TICKET)
      .setLabel('🎫 Ouvrir un ticket')
      .setStyle(ButtonStyle.Primary);

    const row = new ActionRowBuilder<ButtonBuilder>().addComponents(button);

    await channel.send({
      embeds: [embed],
      components: [row],
    });

    console.log(`✅ Message d'ouverture de ticket posté dans #${channel.name}`);
  } catch (error) {
    console.error('❌ Erreur lors de la vérification/création du message d\'ouverture:', error);
  }
}
