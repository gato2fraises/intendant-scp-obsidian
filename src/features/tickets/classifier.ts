import { TicketCategory, CATEGORY_KEYWORDS } from '../../constants';
import { containsKeyword, normalizeText } from '../../utils/text';

// Ajout des nouvelles catégories et mots-clés
export enum ExtendedTicketCategory {
  BUG = 'BUG',
  MODERATION = 'MODERATION',
  ACCESS = 'ACCESS',
  DEV = 'DEV',
  RP_ANIMATION = 'RP_ANIMATION',
  STAFF = 'STAFF',
  PARTENARIAT_PUB = 'PARTENARIAT_PUB',
  OTHER = 'OTHER',
}

export const EXTENDED_CATEGORY_KEYWORDS: Record<ExtendedTicketCategory, string[]> = {
  [ExtendedTicketCategory.BUG]: CATEGORY_KEYWORDS[TicketCategory.BUG],
  [ExtendedTicketCategory.MODERATION]: CATEGORY_KEYWORDS[TicketCategory.MODERATION],
  [ExtendedTicketCategory.ACCESS]: CATEGORY_KEYWORDS[TicketCategory.ACCESS],
  [ExtendedTicketCategory.DEV]: [
    'dev',
    'développeur',
    'developpeur',
    'recrutement dev',
    'recruter dev',
    'responsable developpeur',
    'responsable développeur',
    'postuler dev',
    'candidature dev',
  ],
  [ExtendedTicketCategory.RP_ANIMATION]: [
    'candidature rp',
    'candidature animation',
    'animation',
    'roleplay',
    'rp',
    'responsable roleplay',
    'responsable animation',
    'postuler rp',
    'postuler animation',
  ],
  [ExtendedTicketCategory.STAFF]: [
    'candidature staff',
    'postuler staff',
    'staff',
    'responsable staff',
  ],
  [ExtendedTicketCategory.PARTENARIAT_PUB]: [
    'pub',
    'partenariat',
    'partenaire',
    'partnership',
    'partnerships',
    'partenaire',
  ],
  [ExtendedTicketCategory.OTHER]: [],
};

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
  const categoryMatches: Map<ExtendedTicketCategory, string[]> = new Map();
  // Vérifier chaque catégorie (sauf OTHER qui est le fallback)
  const categoriesToCheck: ExtendedTicketCategory[] = [
    ExtendedTicketCategory.BUG,
    ExtendedTicketCategory.MODERATION,
    ExtendedTicketCategory.ACCESS,
    ExtendedTicketCategory.DEV,
    ExtendedTicketCategory.RP_ANIMATION,
    ExtendedTicketCategory.STAFF,
  ];
  for (const category of categoriesToCheck) {
    const keywords = EXTENDED_CATEGORY_KEYWORDS[category];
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
      category: ExtendedTicketCategory.OTHER as unknown as TicketCategory,
      matchedKeywords: [],
      confidence: 0,
    };
  }
  // Trouver la catégorie avec le plus de matches
  let bestCategory: ExtendedTicketCategory = ExtendedTicketCategory.OTHER;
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
    category: bestCategory as unknown as TicketCategory,
    matchedKeywords: bestMatches,
    confidence: maxConfidence,
  };
}

/**
 * Récupère l'ID du rôle correspondant à une catégorie
 */
export function getRoleIdForCategory(
  category: TicketCategory | ExtendedTicketCategory,
  roleIds: {
    dev: string;
    mod: string;
    admin: string;
    responsableDev?: string;
    responsableAnimation?: string;
    responsableRoleplay?: string;
    responsableStaff?: string;
    support?: string;
  }
): string | null {
  switch (category) {
    case ExtendedTicketCategory.BUG:
      return roleIds.dev;
    case ExtendedTicketCategory.MODERATION:
      return roleIds.mod;
    case ExtendedTicketCategory.ACCESS:
      return roleIds.admin;
    case ExtendedTicketCategory.DEV:
      return roleIds.responsableDev || null;
    case ExtendedTicketCategory.RP_ANIMATION:
      // Si le message contient "roleplay" ou "rp" => responsableRoleplay, sinon responsableAnimation
      // (On suppose que le texte est accessible ici, sinon il faut adapter la logique d'appel)
      // Par défaut, on retourne responsableAnimation
      return roleIds.responsableAnimation || roleIds.responsableRoleplay || null;
    case ExtendedTicketCategory.STAFF:
      return roleIds.responsableStaff || null;
    case ExtendedTicketCategory.OTHER:
      return roleIds.support || null;
    default:
      return roleIds.support || null;
  }
}
