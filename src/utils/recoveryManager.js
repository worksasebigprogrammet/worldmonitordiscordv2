// src/utils/recoveryManager.js
// Récupération des news manquées après un crash ou redémarrage
// Re-poste les articles non publiés depuis le dernier arrêt

'use strict';

const logger = require('./logger');
const NewsArticle = require('../database/models/NewsArticle');
const ServerConfig = require('../database/models/ServerConfig');

/**
 * Récupère et re-publie les news manquées depuis le dernier démarrage
 * @param {object} publisherManager - Instance de PublisherManager
 * @param {number} lookbackMs - Combien de ms en arrière chercher (default: 30min)
 */
async function recoverMissedNews(publisherManager, lookbackMs = 30 * 60 * 1000) {
    try {
        logger.info('[Recovery] Démarrage de la récupération des news manquées...');

        const since = new Date(Date.now() - lookbackMs);

        // Chercher les articles récents qui n'ont pas été postés
        const missed = await NewsArticle.find({
            collectedAt: { $gte: since },
            postedToChannels: { $size: 0 },
        }).sort({ publishedAt: -1 }).limit(50);

        if (missed.length === 0) {
            logger.info('[Recovery] Aucune news manquée à récupérer');
            return { recovered: 0 };
        }

        logger.info(`[Recovery] ${missed.length} news manquées détectées`);

        let recovered = 0;
        for (const article of missed) {
            try {
                await publisherManager.publishNews(article);
                recovered++;
            } catch (err) {
                logger.error(`[Recovery] Erreur publication ${article.articleId} :`, err.message);
            }
        }

        logger.info(`[Recovery] ${recovered}/${missed.length} news récupérées`);
        return { recovered, total: missed.length };

    } catch (error) {
        logger.error('[Recovery] Erreur lors de la récupération :', error.message);
        return { recovered: 0, error: error.message };
    }
}

/**
 * Nettoie les anciens articles expirés (sécurité en plus du TTL MongoDB)
 */
async function cleanOldArticles() {
    try {
        const ttlHours = parseInt(process.env.NEWS_TTL_HOURS || '24', 10);
        const cutoff = new Date(Date.now() - ttlHours * 3600 * 1000);

        const result = await NewsArticle.deleteMany({ collectedAt: { $lt: cutoff } });
        if (result.deletedCount > 0) {
            logger.info(`[Recovery] ${result.deletedCount} articles anciens supprimés`);
        }
        return result.deletedCount;
    } catch (error) {
        logger.error('[Recovery] Erreur nettoyage articles :', error.message);
        return 0;
    }
}

/**
 * Vérifie l'intégrité des ServerConfigs
 * Supprime les entrées corrompues ou orphelines
 */
async function validateServerConfigs(client) {
    try {
        const configs = await ServerConfig.find({});
        let removed = 0;

        for (const config of configs) {
            try {
                // Vérifier si le serveur existe encore
                const guild = await client.guilds.fetch(config.guildId).catch(() => null);
                if (!guild) {
                    logger.warn(`[Recovery] Serveur ${config.guildId} introuvable — config orpheline`);
                    // On ne supprime pas automatiquement, on la désactive
                    config.active = false;
                    await config.save();
                    removed++;
                }
            } catch (err) {
                logger.debug(`[Recovery] Erreur vérification guild ${config.guildId} :`, err.message);
            }
        }

        logger.info(`[Recovery] Vérification configs : ${configs.length} configs, ${removed} désactivées`);
        return { total: configs.length, deactivated: removed };
    } catch (error) {
        logger.error('[Recovery] Erreur validation configs :', error.message);
        return { total: 0, deactivated: 0 };
    }
}

/**
 * Séquence complète de recovery au démarrage
 * @param {object} client - Client Discord.js
 * @param {object} publisherManager - Instance de PublisherManager
 */
async function runStartupRecovery(client, publisherManager) {
    logger.info('[Recovery] === Démarrage de la séquence de recovery ===');

    try {
        // 1. Nettoyer les anciens articles
        await cleanOldArticles();

        // 2. Valider les configs serveur
        if (client?.isReady()) {
            await validateServerConfigs(client);
        }

        // 3. Récupérer les news manquées (si publisherManager disponible)
        if (publisherManager) {
            await recoverMissedNews(publisherManager, 15 * 60 * 1000); // 15 minutes
        }

        logger.info('[Recovery] === Séquence de recovery terminée ===');
    } catch (error) {
        logger.error('[Recovery] Erreur globale :', error.message);
    }
}

module.exports = {
    recoverMissedNews,
    cleanOldArticles,
    validateServerConfigs,
    runStartupRecovery,
};
