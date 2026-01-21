import { Interaction } from 'discord.js';
import { handleButtonInteraction } from '../interactions/buttons';

/**
 * Handler pour l'événement interactionCreate
 * Route les interactions vers les handlers appropriés
 */
export async function handleInteractionCreate(interaction: Interaction): Promise<void> {
  // Gérer les interactions de boutons
  if (interaction.isButton()) {
    await handleButtonInteraction(interaction);
    return;
  }

  // Placeholder pour les futures commandes slash (V1.1+)
  if (interaction.isChatInputCommand()) {
    // TODO: Implémenter les commandes slash
    console.log(`📝 Commande reçue: ${interaction.commandName}`);
    return;
  }
}
