import {
  Guild,
  TextChannel,
  CategoryChannel,
  PermissionFlagsBits,
  ChannelType,
  GuildMember,
  User,
  MessageCreateOptions,
  InteractionReplyOptions,
  ButtonInteraction,
  Message,
} from 'discord.js';

/**
 * Crée un salon texte dans une catégorie avec des permissions spécifiques
 */
export async function createTicketChannel(
  guild: Guild,
  categoryId: string,
  channelName: string,
  user: User | GuildMember,
  staffRoleIds: string[]
): Promise<TextChannel> {
  const category = guild.channels.cache.get(categoryId) as CategoryChannel | undefined;
  
  if (!category || category.type !== ChannelType.GuildCategory) {
    throw new Error(`Category ${categoryId} not found or is not a category`);
  }

  // Permissions de base
  const permissionOverwrites = [
    // @everyone ne peut pas voir le salon
    {
      id: guild.roles.everyone.id,
      deny: [PermissionFlagsBits.ViewChannel],
    },
    // L'auteur du ticket peut voir et écrire
    {
      id: user.id,
      allow: [
        PermissionFlagsBits.ViewChannel,
        PermissionFlagsBits.SendMessages,
        PermissionFlagsBits.ReadMessageHistory,
        PermissionFlagsBits.AttachFiles,
        PermissionFlagsBits.EmbedLinks,
      ],
    },
  ];

  // Ajouter les permissions pour chaque rôle staff
  for (const roleId of staffRoleIds) {
    const role = guild.roles.cache.get(roleId);
    if (role) {
      permissionOverwrites.push({
        id: roleId,
        allow: [
          PermissionFlagsBits.ViewChannel,
          PermissionFlagsBits.SendMessages,
          PermissionFlagsBits.ReadMessageHistory,
          PermissionFlagsBits.AttachFiles,
          PermissionFlagsBits.EmbedLinks,
          PermissionFlagsBits.ManageMessages,
        ],
      });
    }
  }

  const channel = await guild.channels.create({
    name: channelName,
    type: ChannelType.GuildText,
    parent: category,
    permissionOverwrites,
  });

  return channel;
}

/**
 * Supprime un salon en toute sécurité
 */
export async function deleteChannel(channel: TextChannel): Promise<boolean> {
  try {
    await channel.delete();
    return true;
  } catch (error) {
    console.error(`Failed to delete channel ${channel.id}:`, error);
    return false;
  }
}

/**
 * Envoie un message de manière sécurisée (gère les erreurs)
 */
export async function safeSend(
  channel: TextChannel,
  content: string | MessageCreateOptions
): Promise<Message | null> {
  try {
    const options: MessageCreateOptions = typeof content === 'string' 
      ? { content } 
      : content;
    return await channel.send(options);
  } catch (error) {
    console.error(`Failed to send message to ${channel.id}:`, error);
    return null;
  }
}

/**
 * Répond à une interaction de manière sécurisée
 */
export async function safeReply(
  interaction: ButtonInteraction,
  content: string | InteractionReplyOptions,
  ephemeral = true
): Promise<boolean> {
  try {
    let options: InteractionReplyOptions;
    if (typeof content === 'string') {
      options = { content };
    } else {
      options = { ...content };
    }
    // Remplace l'option deprecated 'ephemeral' par le flag 64 si demandé
    if (ephemeral || (typeof content !== 'string' && content.ephemeral)) {
      options.flags = 64;
      delete (options as any).ephemeral;
    }
    if (interaction.replied || interaction.deferred) {
      await interaction.followUp(options);
    } else {
      await interaction.reply(options);
    }
    return true;
  } catch (error) {
    console.error('Failed to reply to interaction:', error);
    return false;
  }
}

/**
 * Diffère une réponse d'interaction de manière sécurisée
 */
export async function safeDeferReply(
  interaction: ButtonInteraction,
  ephemeral = true
): Promise<boolean> {
  try {
    if (!interaction.replied && !interaction.deferred) {
      // Pour deferReply, il faut utiliser { ephemeral: true } (flag non supporté ici)
      const options = ephemeral ? { ephemeral: true } : {};
      await interaction.deferReply(options);
    }
    return true;
  } catch (error) {
    console.error('Failed to defer reply:', error);
    return false;
  }
}

/**
 * Récupère un membre du serveur par son ID
 */
export async function fetchMember(guild: Guild, userId: string): Promise<GuildMember | null> {
  try {
    return await guild.members.fetch(userId);
  } catch {
    return null;
  }
}

/**
 * Formate une mention de rôle
 */
export function roleMention(roleId: string): string {
  return `<@&${roleId}>`;
}

/**
 * Formate une mention de salon
 */
export function channelMention(channelId: string): string {
  return `<#${channelId}>`;
}
