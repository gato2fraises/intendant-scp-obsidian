/**
 * Informations stockées pour chaque ticket
 */
export interface TicketInfo {
  /** ID du salon du ticket */
  channelId: string;
  /** ID de l'utilisateur qui a créé le ticket */
  userId: string;
  /** ID unique du ticket */
  ticketId: string;
  /** Date de création */
  createdAt: Date;
  /** Le ticket a-t-il déjà été classifié ? */
  isClassified: boolean;
}

/**
 * Store en mémoire pour les tickets actifs
 * 
 * Note: En V1, on utilise une Map en mémoire.
 * En V1.1, on pourra ajouter une persistance JSON ou DB.
 */
class TicketStore {
  /** Map userId -> TicketInfo */
  private ticketsByUser: Map<string, TicketInfo> = new Map();
  
  /** Map channelId -> TicketInfo (pour lookup inverse) */
  private ticketsByChannel: Map<string, TicketInfo> = new Map();

  /**
   * Ajoute un nouveau ticket au store
   */
  add(info: TicketInfo): void {
    this.ticketsByUser.set(info.userId, info);
    this.ticketsByChannel.set(info.channelId, info);
    console.log(`📝 Ticket ajouté au store: ${info.ticketId} (user: ${info.userId})`);
  }

  /**
   * Supprime un ticket du store par ID de salon
   */
  removeByChannel(channelId: string): boolean {
    const info = this.ticketsByChannel.get(channelId);
    if (!info) return false;

    this.ticketsByChannel.delete(channelId);
    this.ticketsByUser.delete(info.userId);
    console.log(`🗑️ Ticket supprimé du store: ${info.ticketId}`);
    return true;
  }

  /**
   * Supprime un ticket du store par ID utilisateur
   */
  removeByUser(userId: string): boolean {
    const info = this.ticketsByUser.get(userId);
    if (!info) return false;

    this.ticketsByUser.delete(userId);
    this.ticketsByChannel.delete(info.channelId);
    console.log(`🗑️ Ticket supprimé du store: ${info.ticketId}`);
    return true;
  }

  /**
   * Vérifie si un utilisateur a un ticket ouvert
   */
  hasOpenTicket(userId: string): boolean {
    return this.ticketsByUser.has(userId);
  }

  /**
   * Récupère les infos d'un ticket par ID utilisateur
   */
  getByUser(userId: string): TicketInfo | undefined {
    return this.ticketsByUser.get(userId);
  }

  /**
   * Récupère les infos d'un ticket par ID de salon
   */
  getByChannel(channelId: string): TicketInfo | undefined {
    return this.ticketsByChannel.get(channelId);
  }

  /**
   * Marque un ticket comme classifié
   */
  markAsClassified(channelId: string): boolean {
    const info = this.ticketsByChannel.get(channelId);
    if (!info) return false;

    info.isClassified = true;
    return true;
  }

  /**
   * Vérifie si un ticket est déjà classifié
   */
  isClassified(channelId: string): boolean {
    const info = this.ticketsByChannel.get(channelId);
    return info?.isClassified ?? false;
  }

  /**
   * Retourne le nombre de tickets actifs
   */
  get count(): number {
    return this.ticketsByUser.size;
  }

  /**
   * Liste tous les tickets actifs (pour debug)
   */
  listAll(): TicketInfo[] {
    return Array.from(this.ticketsByUser.values());
  }
}

// Export d'une instance singleton
export const ticketStore = new TicketStore();
