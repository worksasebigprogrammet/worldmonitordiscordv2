// src/index.js
// Point d'entrée principal de WorldMonitor v3
// Initialise Discord, MongoDB, le pipeline et les collecteurs

'use strict';

require('dotenv').config();

const path = require('path');
const fs = require('fs');
const { Client, GatewayIntentBits, Collection } = require('discord.js');
const cron = require('node-cron');

const logger = require('./utils/logger');
const { connectDatabase } = require('./database/connection');
const CollectorManager = require('./collectors/CollectorManager');
const Pipeline = require('./processors/Pipeline');
const NewsPublisher = require('./discord/publisher/NewsPublisher');
const BriefingPublisher = require('./discord/publisher/BriefingPublisher');
const IndexPublisher = require('./discord/publisher/IndexPublisher');
const { handleNewsButton } = require('./discord/interactions/buttonHandler');
const registerCommands = require('./discord/commands/registerCommands');
const { runStartupRecovery } = require('./utils/recoveryManager');

// ─── Vérifications d'environnement ───────────────────────────────────────────
const requiredEnvVars = ['DISCORD_TOKEN', 'MONGODB_URI', 'CLIENT_ID'];
for (const envVar of requiredEnvVars) {
    if (!process.env[envVar]) {
        logger.error(`❌ Variable d'environnement manquante : ${envVar}`);
        process.exit(1);
    }
}

// ─── Création du client Discord ───────────────────────────────────────────────
const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.GuildMessageReactions,
    ],
});

// Collection pour les commandes
client.commands = new Collection();

// ─── Chargement des commandes slash ──────────────────────────────────────────
function loadCommands() {
    const commandsDir = path.join(__dirname, 'discord', 'commands');
    const commandFiles = fs.readdirSync(commandsDir)
        .filter(f => f.endsWith('.js') && f !== 'registerCommands.js');

    for (const file of commandFiles) {
        try {
            const command = require(path.join(commandsDir, file));
            if (command.data && command.execute) {
                client.commands.set(command.data.name, command);
                logger.debug(`[Commands] Commande chargée : /${command.data.name}`);
            }
        } catch (err) {
            logger.error(`[Commands] Erreur chargement ${file} :`, err.message);
        }
    }
    logger.info(`[Commands] ${client.commands.size} commandes chargées`);
}

// ─── Event : Ready ────────────────────────────────────────────────────────────
client.once('ready', async (readyClient) => {
    logger.info(`✅ Discord connecté : ${readyClient.user.tag}`);

    // Enregistrer les commandes slash (au démarrage)
    try {
        const devGuildId = process.env.DEV_GUILD_ID || null;
        await registerCommands(devGuildId);
    } catch (err) {
        logger.warn('[Startup] Enregistrement commandes échoué :', err.message);
    }

    // Initialiser le pipeline et les publishers
    const newsPublisher = new NewsPublisher(readyClient);
    const briefingPublisher = new BriefingPublisher(readyClient);
    const indexPublisher = new IndexPublisher(readyClient);
    const pipeline = new Pipeline(newsPublisher, 'fr');

    // Exposer sur le client pour les commandes
    readyClient.pipeline = pipeline;
    readyClient.newsPublisher = newsPublisher;
    readyClient.briefingPublisher = briefingPublisher;
    readyClient.indexPublisher = indexPublisher;

    // Initialiser le collecteur avec le pipeline comme callback
    const collectorManager = new CollectorManager((article) => pipeline.process(article));
    readyClient.collectorManager = collectorManager;

    // Recovery au démarrage
    await runStartupRecovery(readyClient, newsPublisher);

    // Démarrer la collecte
    collectorManager.start();
    logger.info('🚀 Collecte démarrée');

    // ── Crons ──────────────────────────────────────────────────────────────

    // Briefing toutes les 6h (00:00, 06:00, 12:00, 18:00)
    cron.schedule('0 0,6,12,18 * * *', async () => {
        logger.info('[Cron] Publication briefing...');
        await briefingPublisher.publishAll().catch(e => logger.error('[Cron] Briefing KO :', e.message));
    });

    // Index de tension toutes les 30 minutes
    cron.schedule('*/30 * * * *', async () => {
        logger.debug('[Cron] Mise à jour index...');
        await indexPublisher.publishAll().catch(e => logger.error('[Cron] Index KO :', e.message));
    });

    // Log des stats toutes les heures
    cron.schedule('0 * * * *', () => {
        const ps = pipeline.getStats();
        const cs = collectorManager.getStats();
        logger.info(`[Stats] Pipeline: reçus=${ps.received} traités=${ps.processed} doublons=${ps.duplicates} publiés=${ps.published}`);
        logger.info(`[Stats] Collecteurs: RSS=${cs.rss?.active}/${cs.rss?.total} total=${cs.totalCollected}`);
    });

    // Premier index immédiat après 60s
    setTimeout(() => {
        indexPublisher.publishAll().catch(e => logger.error('[Startup] Index initial KO :', e.message));
    }, 60000);

    logger.info('═══════════════════════════════════════════');
    logger.info('  🌍 WorldMonitor v3 — Opérationnel !');
    logger.info('═══════════════════════════════════════════');
});

// ─── Event : Commandes slash ──────────────────────────────────────────────────
client.on('interactionCreate', async (interaction) => {
    if (interaction.isChatInputCommand()) {
        const command = client.commands.get(interaction.commandName);
        if (!command) return;

        try {
            await command.execute(interaction);
        } catch (error) {
            logger.error(`[Command] Erreur /${interaction.commandName} :`, error.message);
            const reply = { content: `❌ Erreur : ${error.message}`, ephemeral: true };
            if (interaction.deferred || interaction.replied) {
                await interaction.editReply(reply).catch(() => { });
            } else {
                await interaction.reply(reply).catch(() => { });
            }
        }

    } else if (interaction.isButton()) {
        try {
            if (interaction.customId.startsWith('news_')) {
                await handleNewsButton(interaction);
            }
        } catch (error) {
            logger.error('[Button] Erreur :', error.message);
        }
    }
});

// ─── Gestion propre de l'arrêt ────────────────────────────────────────────────
async function shutdown(signal) {
    logger.info(`[Shutdown] Signal ${signal} reçu — arrêt propre...`);

    // Arrêter les collecteurs
    if (client.collectorManager) {
        client.collectorManager.stop();
    }

    // Déconnecter Discord
    client.destroy();

    // Déconnecter MongoDB
    const { disconnectDatabase } = require('./database/connection');
    await disconnectDatabase();

    logger.info('[Shutdown] Arrêt propre terminé');
    process.exit(0);
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('uncaughtException', (error) => {
    logger.error('[FATAL] Exception non capturée :', error.message, error.stack);
    // On ne crash pas pour PM2 — on log et on continue
});
process.on('unhandledRejection', (reason) => {
    logger.error('[FATAL] Rejection non gérée :', reason?.message || reason);
});

// ─── Démarrage ────────────────────────────────────────────────────────────────
async function main() {
    logger.info('═══════════════════════════════════════════');
    logger.info('  🌍 WorldMonitor v3 — Démarrage...');
    logger.info('═══════════════════════════════════════════');

    // 1. Connexion MongoDB
    try {
        await connectDatabase();
    } catch (dbErr) {
        logger.error('[Startup] MongoDB KO — arrêt :', dbErr.message);
        process.exit(1);
    }

    // 2. Charger les commandes
    loadCommands();

    // 3. Connexion Discord
    try {
        await client.login(process.env.DISCORD_TOKEN);
    } catch (discordErr) {
        logger.error('[Startup] Discord login KO :', discordErr.message);
        process.exit(1);
    }
}

main();
