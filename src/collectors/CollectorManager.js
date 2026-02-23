// src/collectors/CollectorManager.js
// Gestionnaire central des collecteurs — polling continu staggeré
// Orchestre RSS, USGS, GDELT, GoogleNews
// Dès qu'un article est détecté → pipeline traitement + publication IMMÉDIATE

'use strict';

const logger = require('../utils/logger');
const RSSCollector = require('./RSSCollector');
const USGSCollector = require('./USGSCollector');
const GDELTCollector = require('./GDELTCollector');
const GoogleNewsCollector = require('./GoogleNewsCollector');
const { ALL_SOURCES, WORLD_SOURCES, TECH_SOURCES } = require('../config/sources');
const { INTERVALS } = require('../config/constants');

class CollectorManager {
    /**
     * @param {Function} onArticle - Callback pipeline : (article) => Promise<void>
     */
    constructor(onArticle) {
        this.onArticle = onArticle;
        this.isRunning = false;

        // Statistiques globales
        this.stats = {
            totalCollected: 0,
            rssCollected: 0,
            usgsCollected: 0,
            gdeltCollected: 0,
            googleCollected: 0,
            startedAt: null,
            lastCycleAt: null,
        };

        // Timers des intervalles (pour pouvoir les arrêter)
        this.timers = [];

        // Initialiser les collecteurs
        this._initCollectors();
    }

    /**
     * Initialise tous les collecteurs avec le callback centralisé
     * @private
     */
    _initCollectors() {
        // Callback wrappé avec compteur
        const makeCallback = (type) => async (article) => {
            this.stats.totalCollected++;
            this.stats[`${type}Collected`]++;
            try {
                await this.onArticle(article);
            } catch (err) {
                logger.error(`[CollectorManager] Erreur pipeline ${type} :`, err.message);
            }
        };

        // RSS — toutes les sources
        this.rssCollector = new RSSCollector(ALL_SOURCES, makeCallback('rss'));

        // USGS — séismes
        this.usgsCollector = new USGSCollector(makeCallback('usgs'));

        // GDELT — événements géopolitiques
        this.gdeltCollector = new GDELTCollector(makeCallback('gdelt'));

        // Google News — topics géopolitiques
        this.googleCollector = new GoogleNewsCollector(makeCallback('google'));
    }

    /**
     * Démarre tous les collecteurs en mode polling continu
     */
    start() {
        if (this.isRunning) {
            logger.warn('[CollectorManager] Déjà en cours d\'exécution');
            return;
        }

        this.isRunning = true;
        this.stats.startedAt = new Date();
        logger.info('[CollectorManager] 🚀 Démarrage des collecteurs...');

        // ── RSS : polling toutes les 60 secondes ──────────────────────────────
        // Premier poll immédiat, puis interval
        this._runSafely('RSS', () => this.rssCollector.poll());
        const rssTimer = setInterval(async () => {
            this._runSafely('RSS', () => this.rssCollector.poll());
        }, INTERVALS.RSS_POLLING);
        this.timers.push(rssTimer);

        // ── USGS : toutes les 3 minutes ───────────────────────────────────────
        // Décalé de 20s pour éviter la surcharge au démarrage
        setTimeout(() => {
            this._runSafely('USGS', () => this.usgsCollector.poll());
            const usgsTimer = setInterval(() => {
                this._runSafely('USGS', () => this.usgsCollector.poll());
            }, INTERVALS.USGS);
            this.timers.push(usgsTimer);
        }, 20000);

        // ── GDELT : toutes les 2 minutes ──────────────────────────────────────
        // Décalé de 40s
        setTimeout(() => {
            this._runSafely('GDELT', () => this.gdeltCollector.poll());
            const gdeltTimer = setInterval(() => {
                this._runSafely('GDELT', () => this.gdeltCollector.poll());
            }, INTERVALS.GDELT);
            this.timers.push(gdeltTimer);
        }, 40000);

        // ── Google News : toutes les 2 minutes ───────────────────────────────
        // Décalé de 60s
        setTimeout(() => {
            this._runSafely('GoogleNews', () => this.googleCollector.poll());
            const googleTimer = setInterval(() => {
                this._runSafely('GoogleNews', () => this.googleCollector.poll());
            }, INTERVALS.GOOGLE_NEWS);
            this.timers.push(googleTimer);
        }, 60000);

        const totalSources = ALL_SOURCES.length;
        const activeSources = this.rssCollector.getSourcesStatus().filter(s => !s.disabled).length;
        logger.info(`[CollectorManager] ✅ ${activeSources}/${totalSources} sources actives — polling démarré`);
    }

    /**
     * Arrête tous les collecteurs
     */
    stop() {
        this.isRunning = false;
        for (const timer of this.timers) {
            clearInterval(timer);
        }
        this.timers = [];
        logger.info('[CollectorManager] Collecteurs arrêtés');
    }

    /**
     * Force un cycle de collecte immédiat (pour /test)
     */
    async forceCollection() {
        logger.info('[CollectorManager] 🔄 Collecte forcée...');
        await Promise.allSettled([
            this._runSafely('RSS-Force', () => this.rssCollector.poll()),
            this._runSafely('USGS-Force', () => this.usgsCollector.poll()),
        ]);
        logger.info('[CollectorManager] Collecte forcée terminée');
    }

    /**
     * Teste et désactive les sources RSS en erreur (pour /refresh sources)
     */
    async refreshSources() {
        logger.info('[CollectorManager] Vérification des sources RSS...');

        const statuses = this.rssCollector.getSourcesStatus();
        const disabled = statuses.filter(s => s.disabled);
        const failed = statuses.filter(s => !s.ok && !s.disabled);

        // Réactiver les sources désactivées pour retenter
        for (const source of disabled) {
            this.rssCollector.reactivateSource(source.name);
        }

        logger.info(`[CollectorManager] Sources refreshées : ${disabled.length} réactivées, ${failed.length} en erreur`);
        return { reactivated: disabled.length, failed: failed.length };
    }

    /**
     * Retourne les statistiques globales des collecteurs
     */
    getStats() {
        const rssStats = this.rssCollector.getSourcesStatus();
        const activeCount = rssStats.filter(s => !s.disabled).length;
        const failedCount = rssStats.filter(s => s.disabled).length;

        return {
            ...this.stats,
            isRunning: this.isRunning,
            rss: {
                total: rssStats.length,
                active: activeCount,
                disabled: failedCount,
            },
        };
    }

    /**
     * Retourne le statut de toutes les sources RSS
     */
    getSourcesStatus() {
        return this.rssCollector.getSourcesStatus();
    }

    /**
     * Exécute une fonction de polling en sécurité (try/catch)
     * @param {string} name
     * @param {Function} fn
     * @private
     */
    async _runSafely(name, fn) {
        this.stats.lastCycleAt = new Date();
        try {
            await fn();
        } catch (err) {
            logger.error(`[CollectorManager] Erreur collecteur ${name} :`, err.message);
        }
    }
}

module.exports = CollectorManager;
