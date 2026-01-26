import { Client, MessageReaction, User, PartialMessageReaction, PartialUser, GuildMember } from 'discord.js';
import { ROLE_MEMBRE_ID } from './reglementMessage';

// ID du message de règlement
const REGLEMENT_MESSAGE_ID = '1462905619823591608';

export function setupReglementReactionListener(client: Client) {
  client.on('messageReactionAdd', async (reaction: MessageReaction | PartialMessageReaction, user: User | PartialUser) => {
    if (reaction.message.id !== REGLEMENT_MESSAGE_ID) return;
    if (reaction.emoji.name !== '✅') return;
    if (user.bot) return;
    const member = await reaction.message.guild?.members.fetch(user.id).catch(() => null);
    if (!member) return;
    if (member.roles.cache.has(ROLE_MEMBRE_ID)) return;
    await member.roles.add(ROLE_MEMBRE_ID, 'Acceptation du règlement');
  });
}
