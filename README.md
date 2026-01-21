# 🎫 Bot Discord de Gestion de Tickets - V1

Bot Discord simple et fiable pour la gestion des tickets de support.

## Fonctionnalités

- ✅ Création de tickets via bouton interactif
- ✅ Salon privé dédié par ticket
- ✅ Classification automatique du premier message
- ✅ Ping automatique du rôle staff approprié
- ✅ Fermeture manuelle avec confirmation
- ✅ Anti-spam (cooldown sur le bouton)
- ✅ Un seul ticket par utilisateur

## Catégories de tickets

| Catégorie | Mots-clés | Rôle notifié |
|-----------|-----------|--------------|
| 🐛 BUG | bug, erreur, crash, ne marche pas... | @dev |
| 🛡️ MODERATION | ban, mute, insulte, harcèlement... | @mod |
| 🔑 ACCESS | rôle, accès, permission, whitelist... | @admin |
| ❓ OTHER | (par défaut) | @support |

## Installation

### Prérequis

- Node.js 18+ 
- npm ou yarn
- Un bot Discord avec les permissions appropriées

### Configuration

1. Clonez le projet et installez les dépendances :

```bash
npm install
```

2. Copiez `.env.example` vers `.env` et remplissez les valeurs :

```bash
cp .env.example .env
```

3. Configurez les variables d'environnement :

| Variable | Description |
|----------|-------------|
| `DISCORD_TOKEN` | Token du bot Discord |
| `GUILD_ID` | ID du serveur Discord |
| `TICKETS_CATEGORY_ID` | ID de la catégorie "Tickets" |
| `TICKET_OPENER_CHANNEL_ID` | ID du salon "ouvrir-un-ticket" |
| `ROLE_DEV_ID` | ID du rôle @dev |
| `ROLE_MOD_ID` | ID du rôle @mod |
| `ROLE_ADMIN_ID` | ID du rôle @admin |
| `ROLE_SUPPORT_ID` | ID du rôle @support (optionnel) |

### Lancement

```bash
# Mode développement
npm run dev

# Production
npm run build
npm start
```

## Structure du projet

```
src/
├── index.ts                    # Point d'entrée
├── config.ts                   # Configuration et validation
├── constants.ts                # Constantes (IDs, mots-clés, messages)
├── events/
│   ├── ready.ts               # Événement de connexion
│   ├── interactionCreate.ts   # Gestion des interactions
│   └── messageCreate.ts       # Capture des messages
├── features/tickets/
│   ├── ticket.service.ts      # Logique métier des tickets
│   ├── ticket.store.ts        # Stockage en mémoire
│   └── classifier.ts          # Classification par mots-clés
├── interactions/buttons/
│   ├── index.ts               # Router des boutons
│   ├── openTicket.ts          # Handler "Ouvrir un ticket"
│   └── closeTicket.ts         # Handlers de fermeture
└── utils/
    ├── discord.ts             # Helpers Discord
    └── text.ts                # Utilitaires texte
```

## Configuration Discord

### Permissions du bot

Le bot nécessite les permissions suivantes :
- Manage Channels
- Send Messages
- Embed Links
- Attach Files
- Read Message History
- View Channels

### Structure des salons

```
📁 Tickets (catégorie)
├── #ouvrir-un-ticket (salon public)
└── #ticket-username-xxx (salons créés dynamiquement)
```

### Intents requis

Dans le portail développeur Discord, activez :
- Server Members Intent
- Message Content Intent

## Utilisation

1. Un utilisateur clique sur "🎫 Ouvrir un ticket" dans le salon dédié
2. Le bot crée un salon privé `ticket-username-xxx`
3. L'utilisateur décrit son problème
4. Le bot analyse le message et ping le rôle approprié
5. Le staff prend en charge le ticket
6. Le ticket est fermé via le bouton "Fermer le ticket"

## Évolutions prévues (V1.1+)

- [ ] Persistance des tickets (JSON/DB)
- [ ] Génération de transcripts
- [ ] Commandes slash
- [ ] Statistiques de support
- [ ] Réouverture de tickets

## Licence

ISC
# intendant-scp-obsidian
# intendant-scp-obsidian
