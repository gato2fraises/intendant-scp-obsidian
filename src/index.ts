import { Client, GatewayIntentBits, Partials } from 'discord.js';
import { config } from './config';
import { handleReady } from './events/ready';
import { sendReglementMessage } from './events/reglementMessage';
import { setupReglementReactionListener } from './events/reglementReaction';
import { handleInteractionCreate } from './events/interactionCreate';
import { handleMessageCreate } from './events/messageCreate';

/**
 * Point d'entrée du bot Discord
 */
async function main(): Promise<void> {
  console.log('🚀 Démarrage du bot de tickets...');

  // Créer le client Discord avec les intents nécessaires
  const client = new Client({
    intents: [
      GatewayIntentBits.Guilds,
      GatewayIntentBits.GuildMessages,
      GatewayIntentBits.MessageContent,
      GatewayIntentBits.GuildMembers,
    ],
    partials: [
      Partials.Channel,
      Partials.Message,
    ],
  });

  // Enregistrer les handlers d'événements
  client.once('ready', (readyClient) => {
    handleReady(readyClient);
    sendReglementMessage(readyClient);
    setupReglementReactionListener(readyClient);
  });

  client.on('interactionCreate', handleInteractionCreate);
  client.on('messageCreate', handleMessageCreate);

  // Gestion des erreurs globales
  client.on('error', (error) => {
    console.error('❌ Erreur Discord client:', error);
  });

  client.on('warn', (warning) => {
    console.warn('⚠️ Avertissement Discord:', warning);
  });

  process.on('unhandledRejection', (error) => {
    console.error('❌ Unhandled promise rejection:', error);
  });

  process.on('uncaughtException', (error) => {
    console.error('❌ Uncaught exception:', error);
    process.exit(1);
  });

  // Connexion au client Discord
  try {
    await client.login(config.DISCORD_TOKEN);
  } catch (error) {
    console.error('❌ Échec de la connexion:', error);
    process.exit(1);
  }
}

// Lancer le bot
main();
