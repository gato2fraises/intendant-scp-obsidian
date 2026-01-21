/**
 * Normalise un texte pour la classification
 * - Convertit en minuscules
 * - Supprime les accents
 * - Supprime les caractères spéciaux superflus
 */
export function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // Supprime les accents
    .replace(/[^\w\s]/g, ' ') // Remplace les caractères spéciaux par des espaces
    .replace(/\s+/g, ' ') // Normalise les espaces multiples
    .trim();
}

/**
 * Vérifie si un texte contient un mot-clé (en tenant compte des limites de mots)
 */
export function containsKeyword(text: string, keyword: string): boolean {
  const normalizedText = normalizeText(text);
  const normalizedKeyword = normalizeText(keyword);
  
  // Pour les mots-clés multi-mots, on cherche la phrase exacte
  if (normalizedKeyword.includes(' ')) {
    return normalizedText.includes(normalizedKeyword);
  }
  
  // Pour les mots simples, on vérifie les limites de mots
  const regex = new RegExp(`\\b${escapeRegex(normalizedKeyword)}\\b`, 'i');
  return regex.test(normalizedText);
}

/**
 * Échappe les caractères spéciaux pour une utilisation dans une regex
 */
function escapeRegex(string: string): string {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Génère un ID unique court pour les tickets
 */
export function generateTicketId(): string {
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).substring(2, 6);
  return `${timestamp}-${random}`.toUpperCase();
}

/**
 * Formate un nom de salon ticket
 */
export function formatTicketChannelName(username: string, ticketId: string): string {
  // Nettoie le username pour le nom du salon
  const cleanUsername = username
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .substring(0, 20);
  
  return `ticket-${cleanUsername}-${ticketId.toLowerCase()}`;
}
