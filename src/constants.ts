/**
 * ID du rôle à ping pour les tickets pub/partenariat
 */
export const ROLE_PUB_PARTENARIAT_ID = '1462883704761352192';
/**
 * Catégories de tickets disponibles
 */
export enum TicketCategory {
  BUG = 'BUG',
  MODERATION = 'MODERATION',
  ACCESS = 'ACCESS',
  OTHER = 'OTHER',
}

/**
 * Mots-clés pour la classification des tickets
 */
export const CATEGORY_KEYWORDS: Record<TicketCategory, string[]> = {
  [TicketCategory.BUG]: [
    'bug',
    'erreur',
    'crash',
    'ne marche pas',
    'marche pas',
    'problème technique',
    'probleme technique',
    'ne fonctionne pas',
    'fonctionne pas',
    'cassé',
    'casse',
    'planté',
    'plante',
    'freeze',
    'lag',
    'lent',
    'bloqué',
    'bloque',
    'error',
    'broken',
  ],
  [TicketCategory.MODERATION]: [
    'ban',
    'banni',
    'mute',
    'muté',
    'insulte',
    'insulté',
    'harcèlement',
    'harcelement',
    'harcelé',
    'harcele',
    'report',
    'signalement',
    'signaler',
    'toxique',
    'toxic',
    'abus',
    'spam',
    'troll',
    'menace',
    'menacé',
    'violence',
    'violent',
    'racisme',
    'raciste',
    'discrimination',
  ],
  [TicketCategory.ACCESS]: [
    'rôle',
    'role',
    'accès',
    'acces',
    'permission',
    'permissions',
    'whitelist',
    'white list',
    'whitelister',
    'rejoindre',
    'join',
    'accéder',
    'acceder',
    'autorisation',
    'droits',
    'grade',
    'rang',
    'rank',
  ],
  [TicketCategory.OTHER]: [],
};

/**
 * Labels et descriptions pour chaque catégorie
 */
export const CATEGORY_INFO: Record<string, { label: string; emoji: string; description: string }> = {
    PARTENARIAT_PUB: {
      label: 'Pub / Partenariat',
      emoji: '🤝',
      description: 'Demande de publicité ou de partenariat',
    },
  [TicketCategory.BUG]: {
    label: 'Bug / Problème technique',
    emoji: '🐛',
    description: 'Problème technique, bug ou dysfonctionnement',
  },
  [TicketCategory.MODERATION]: {
    label: 'Modération',
    emoji: '🛡️',
    description: 'Signalement, plainte ou problème de modération',
  },
  [TicketCategory.ACCESS]: {
    label: 'Accès / Permissions',
    emoji: '🔑',
    description: 'Demande de rôle, accès ou permission',
  },
  [TicketCategory.OTHER]: {
    label: 'Autre',
    emoji: '❓',
    description: 'Autre demande ou question',
  },
  DEV: {
    label: 'Recrutement Développeur',
    emoji: '💻',
    description: 'Candidature ou question pour le pôle développement',
  },
  RP_ANIMATION: {
    label: 'Roleplay / Animation',
    emoji: '🎭',
    description: 'Candidature ou question pour le pôle animation ou RP',
  },
  STAFF: {
    label: 'Recrutement Staff',
    emoji: '📝',
    description: 'Candidature ou question pour le staff général',
  },
};

/**
 * IDs des boutons d'interaction
 */
export const ButtonIds = {
  OPEN_TICKET: 'open_ticket',
  CLOSE_TICKET: 'close_ticket',
  CONFIRM_CLOSE: 'confirm_close_ticket',
  CANCEL_CLOSE: 'cancel_close_ticket',
  ACCEPT_RULES: 'accept_rules',
} as const;

/**
 * Messages du bot
 */
export const Messages = {
  TICKET_OPENER_TITLE: '🎫 Support & Assistance',
  TICKET_OPENER_DESCRIPTION: 
    '**Besoin d\'aide ?**\n\n' +
    'Cliquez sur le bouton ci-dessous pour ouvrir un ticket.\n' +
    'Un membre du staff vous répondra dès que possible.\n\n' +
    '⚠️ **Attention** : Vous ne pouvez avoir qu\'un seul ticket ouvert à la fois.',
  
  TICKET_WELCOME: (username: string) =>
    `👋 Bienvenue **${username}** !\n\n` +
    '📝 **Décrivez votre problème ou votre demande** en un message clair et détaillé.\n\n' +
    '> ℹ️ Votre message sera analysé pour diriger votre demande vers le bon membre du staff.\n' +
    '> ⏳ Merci de patienter après avoir envoyé votre message.',
  
  TICKET_ALREADY_OPEN: 'Vous avez déjà un ticket ouvert. Veuillez le fermer avant d\'en créer un nouveau.',
  
  TICKET_CREATED: (channelMention: string) =>
    `✅ Votre ticket a été créé ! Rendez-vous dans ${channelMention}`,
  
  TICKET_CLASSIFIED: (category: string, emoji: string, roleMention: string, keywords: string[]) =>
    `${emoji} **Ticket catégorisé : ${category}**\n\n` +
    `${roleMention} a été notifié et prendra en charge votre demande.\n\n` +
    (keywords.length > 0 ? `🔍 *Mots-clés détectés : ${keywords.join(', ')}*` : ''),
  
  CLOSE_CONFIRM_TITLE: '⚠️ Fermer le ticket ?',
  CLOSE_CONFIRM_DESCRIPTION: 
    'Êtes-vous sûr de vouloir fermer ce ticket ?\n' +
    'Cette action est irréversible.',
  
  TICKET_CLOSED: (username: string) =>
    `🔒 Ticket fermé par **${username}**.`,
  
  TICKET_CLOSING: '🔒 Fermeture du ticket dans 5 secondes...',
} as const;

/**
 * Cooldown anti-spam (en millisecondes)
 */
export const BUTTON_COOLDOWN_MS = 10000; // 10 secondes
