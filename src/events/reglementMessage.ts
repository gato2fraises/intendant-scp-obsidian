import { Client, TextChannel, EmbedBuilder, Colors, ActionRowBuilder, ButtonBuilder, ButtonStyle } from 'discord.js';

// ID du salon où poster le règlement
const REGLEMENT_CHANNEL_ID = '1462905619823591608';
// ID du rôle membre à donner
export const ROLE_MEMBRE_ID = '1462883865474367673';

import { ButtonIds } from '../constants';

export async function sendReglementMessage(client: Client<true>) {
  const channel = client.channels.cache.get(REGLEMENT_CHANNEL_ID) as TextChannel | undefined;
  if (!channel) {
    console.error('Salon de règlement introuvable');
    return;
  }

  const embed = new EmbedBuilder()
    .setColor(Colors.Orange)
    .setTitle('📜 RÈGLEMENT DU SERVEUR 📜')
    .setDescription(
      "L’accès au rôle Membre implique l’acceptation complète de ce règlement.\n\n" +
      "**🔹 Règles générales**\n" +
      "- Le respect est obligatoire envers tous les membres.\n  → Aucune insulte, provocation, harcèlement ou discrimination (racisme, sexisme, homophobie, etc.).\n" +
      "- Les propos violents, haineux, sexuels explicites ou choquants sont strictement interdits.\n" +
      "- Pas de spam, flood, publicité ou auto-promotion sans autorisation du staff.\n\n" +
      "**🔹 Comportement sur le serveur**\n" +
      "- Utilise les salons pour leur usage prévu (hors-sujet = sanction possible).\n" +
      "- Pas de troll excessif, fake news ou comportements visant à nuire à l’ambiance du serveur.\n" +
      "- Les pseudos, photos de profil et statuts doivent rester appropriés.\n\n" +
      "**🔹 Sécurité & confidentialité**\n" +
      "- Ne partage jamais d’informations personnelles (les tiennes ou celles des autres).\n" +
      "- Toute tentative d’arnaque, phishing ou lien malveillant entraînera un bannissement immédiat.\n\n" +
      "**🔹 Staff & sanctions**\n" +
      "- Le staff a le dernier mot.\n  → Les décisions doivent être respectées, même en cas de désaccord.\n" +
      "- Le non-respect du règlement peut entraîner :\n  avertissement → mute → kick → ban, selon la gravité.\n\n" +
      "✅ **Acceptation**\nEn réagissant avec ✅ ou en utilisant la commande prévue, tu confirmes avoir lu, compris et accepté ce règlement, et tu recevras le rôle Membre."
    );

  const row = new ActionRowBuilder<ButtonBuilder>().addComponents(
    new ButtonBuilder()
      .setCustomId(ButtonIds.ACCEPT_RULES)
      .setLabel('✅ J\'accepte le règlement')
      .setStyle(ButtonStyle.Success)
  );

  await channel.send({ embeds: [embed], components: [row] });
}
