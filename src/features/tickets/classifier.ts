import { TicketCategory, CATEGORY_KEYWORDS } from '../../constants';
import { containsKeyword, normalizeText } from '../../utils/text';

/**
 * Résultat de la classification d'un ticket
 */
export interface ClassificationResult {
  /** Catégorie déterminée */
  category: TicketCategory;
  /** Mots-clés qui ont matché */
  matchedKeywords: string[];
  /** Score de confiance (nombre de mots-clés matchés) */
  confidence: number;
}

/**
 * Classifie un texte en fonction des mots-clés définis
 * 
 * @param text - Le texte à classifier (premier message du ticket)
 * @returns Le résultat de la classification
 */
export function classify(text: string): ClassificationResult {
  const normalizedText = normalizeText(text);
  
  // Compteur de matches par catégorie
  const categoryMatches: Map<TicketCategory, string[]> = new Map();
  
  // Vérifier chaque catégorie (sauf OTHER qui est le fallback)
  const categoriesToCheck: TicketCategory[] = [
    TicketCategory.BUG,
    TicketCategory.MODERATION,
    TicketCategory.ACCESS,
  ];

  for (const category of categoriesToCheck) {
    const keywords = CATEGORY_KEYWORDS[category];
    const matched: string[] = [];

    for (const keyword of keywords) {
      if (containsKeyword(normalizedText, keyword)) {
        matched.push(keyword);
      }
    }

    if (matched.length > 0) {
      categoryMatches.set(category, matched);
    }
  }

  // Si aucune catégorie n'a matché, retourner OTHER
  if (categoryMatches.size === 0) {
    return {
      category: TicketCategory.OTHER,
      matchedKeywords: [],
      confidence: 0,
    };
  }

  // Trouver la catégorie avec le plus de matches
  let bestCategory: TicketCategory = TicketCategory.OTHER;
  let bestMatches: string[] = [];
  let maxConfidence = 0;

  for (const [category, matched] of categoryMatches) {
    if (matched.length > maxConfidence) {
      maxConfidence = matched.length;
      bestCategory = category;
      bestMatches = matched;
    }
  }

  return {
    category: bestCategory,
    matchedKeywords: bestMatches,
    confidence: maxConfidence,
  };
}

/**
 * Récupère l'ID du rôle correspondant à une catégorie
 */
export function getRoleIdForCategory(
  category: TicketCategory,
  roleIds: {
    dev: string;
    mod: string;
    admin: string;
    support?: string;
  }
): string | null {
  switch (category) {
    case TicketCategory.BUG:
      return roleIds.dev;
    case TicketCategory.MODERATION:
      return roleIds.mod;
    case TicketCategory.ACCESS:
      return roleIds.admin;
    case TicketCategory.OTHER:
      return roleIds.support || null;
    default:
      return roleIds.support || null;
  }
}
