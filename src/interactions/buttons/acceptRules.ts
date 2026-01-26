import { ButtonInteraction } from 'discord.js';
import { ROLE_MEMBRE_ID } from '../../events/reglementMessage';

export async function handleAcceptRules(interaction: ButtonInteraction) {
  if (!interaction.guild || !interaction.member || interaction.user.bot) return;
  const member = await interaction.guild.members.fetch(interaction.user.id).catch(() => null);
  if (!member) return;
  if (member.roles.cache.has(ROLE_MEMBRE_ID)) {
    await interaction.reply({ content: 'Tu as déjà le rôle Membre !', flags: 64 });
    return;
  }
  await member.roles.add(ROLE_MEMBRE_ID, 'Acceptation du règlement via bouton');
  await interaction.reply({ content: '✅ Tu as accepté le règlement et reçu le rôle Membre !', flags: 64 });
}
