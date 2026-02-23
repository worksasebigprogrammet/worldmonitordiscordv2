// src/collectors/RSSCollector.js
// Collecteur RSS principal — polling staggeré de 250+ flux
// Groupe de 5 flux espacés de 10s, détection immédiate de nouveaux articles

'use strict';

const RSSParser = require('rss-parser');
const axios = require('axios');
const logger = require('../utils/logger');
const { STAGGER } = require('../config/constants');

// Parser RSS avec timeout et user-agent personnalisé
const parser = new RSSParser({
    timeout: 15000,
    headers: {
        'User-Agent': 'WorldMonitor/3.0 RSS Bot (+https://github.com/worldmonitor)',
        'Accept': 'application/rss+xml, application/xml, text/xml, */*',
    },
    customFields: {
        item: ['media:content', 'media:thumbnail', 'enclosure', 'content:encoded'],
    },
});

class RSSCollector {
    /**
     * @param {Array} sources - Liste des sources RSS
     * @param {Function} onArticle - Callback appelé dès qu'un nouvel article est trouvé
     */
    constructor(sources, onArticle) {
        this.sources = sources;
        this.onArticle = onArticle;

        // Historique des URLs déjà vus par source (anti-doublon local)
        this.seenUrls = new Map(); // sourceName → Set<url>

        // Statut de chaque source
        this.sourceStatus = new Map(); // sourceName → { ok, lastError, failCount, lastCheck }

        // Initialiser les compteurs
        this.totalFetched = 0;
        this.totalNew = 0;

        // Initialiser le statut de chaque source
        for (const source of this.sources) {
            this.seenUrls.set(source.name, new Set());
            this.sourceStatus.set(source.name, {
                ok: true,
                lastError: null,
                failCount: 0,
                lastCheck: null,
                disabled: false,
            });
        }
    }

    /**
     * Lance un cycle de polling staggeré complet
     * Groupe de GROUP_SIZE sources, espacées de GROUP_DELAY ms
     */
    async poll() {
        const activeSources = this.sources.filter(s => {
            const status = this.sourceStatus.get(s.name);
            return !status?.disabled;
        });

        logger.debug(`[RSS] Démarrage polling : ${activeSources.length} sources actives`);

        const groupSize = STAGGER.RSS_GROUP_SIZE;
        const groupDelay = STAGGER.RSS_GROUP_DELAY;

        for (let i = 0; i < activeSources.length; i += groupSize) {
            const group = activeSources.slice(i, i + groupSize);

            // Traiter le groupe en parallèle
            await Promise.allSettled(
                group.map(source => this._fetchSource(source))
            );

            // Espacer les groupes (sauf le dernier)
            if (i + groupSize < activeSources.length) {
                await this._sleep(groupDelay);
            }
        }

        logger.debug(`[RSS] Cycle terminé — ${this.totalNew} nouveaux articles au total`);
    }

    /**
     * Récupère et traite un flux RSS individuel
     * @param {object} source
     * @private
     */
    async _fetchSource(source) {
        const status = this.sourceStatus.get(source.name);

        try {
            const feed = await this._parseFeedWithFallback(source.url);
            if (!feed || !feed.items) {
                throw new Error('Feed vide ou invalide');
            }

            status.ok = true;
            status.failCount = 0;
            status.lastCheck = new Date();

            const seen = this.seenUrls.get(source.name);
            let newCount = 0;

            for (const item of feed.items) {
                const url = item.link || item.guid || item.id;
                if (!url) continue;

                // Skip si déjà vu
                if (seen.has(url)) continue;
                seen.add(url);

                // Limiter la mémoire (garder seulement les 500 dernières URLs par source)
                if (seen.size > 500) {
                    const firstKey = seen.values().next().value;
                    seen.delete(firstKey);
                }

                this.totalFetched++;
                newCount++;

                // Construire l'objet article normalisé
                const article = this._normalizeItem(item, source, feed);

                // Callback immédiat sans attendre la fin du cycle
                try {
                    await this.onArticle(article);
                    this.totalNew++;
                } catch (cbErr) {
                    logger.error(`[RSS] Erreur callback pour "${article.title}" :`, cbErr.message);
                }
            }

            if (newCount > 0) {
                logger.collector(source.name, `${newCount} nouveaux articles`);
            }

        } catch (error) {
            status.ok = false;
            status.lastError = error.message;
            status.failCount = (status.failCount || 0) + 1;
            status.lastCheck = new Date();

            // Désactiver après 5 échecs consécutifs
            if (status.failCount >= 5) {
                status.disabled = true;
                logger.warn(`[RSS] Source désactivée après 5 échecs : ${source.name} (${error.message})`);
            } else {
                logger.debug(`[RSS] Erreur source ${source.name} (${status.failCount}/5) : ${error.message}`);
            }
        }
    }

    /**
     * Parse un flux RSS avec fallback axios si rss-parser échoue
     * @param {string} url
     * @private
     */
    async _parseFeedWithFallback(url) {
        try {
            return await parser.parseURL(url);
        } catch (primaryErr) {
            // Fallback : télécharger le XML manuellement puis parser
            try {
                const response = await axios.get(url, {
                    timeout: 12000,
                    headers: {
                        'User-Agent': 'Mozilla/5.0 WorldMonitor/3.0',
                        'Accept': 'application/rss+xml, application/xml, text/xml, */*',
                    },
                    responseType: 'text',
                    maxRedirects: 3,
                });
                return await parser.parseString(response.data);
            } catch (fallbackErr) {
                throw new Error(`Primary: ${primaryErr.message} | Fallback: ${fallbackErr.message}`);
            }
        }
    }

    /**
     * Normalise un item RSS en objet article standard
     * @param {object} item - Item RSS brut
     * @param {object} source - Métadonnées de la source
     * @param {object} feed - Feed RSS complet
     * @returns {object} Article normalisé
     * @private
     */
    _normalizeItem(item, source, feed) {
        // Extraire l'image de différents champs possibles
        let imageUrl = null;
        if (item['media:content']?.url) imageUrl = item['media:content'].url;
        else if (item['media:thumbnail']?.url) imageUrl = item['media:thumbnail'].url;
        else if (item.enclosure?.url && item.enclosure.type?.startsWith('image/')) imageUrl = item.enclosure.url;
        else if (item.image) imageUrl = item.image;

        // Extraire la description propre (sans HTML)
        let description = item.contentSnippet || item.summary || item.description || '';
        description = description.replace(/<[^>]*>/g, '').trim().slice(0, 1000);

        // Date de publication
        let publishedAt = new Date();
        if (item.pubDate || item.isoDate || item.date) {
            const parsed = new Date(item.pubDate || item.isoDate || item.date);
            if (!isNaN(parsed.getTime())) publishedAt = parsed;
        }

        return {
            title: (item.title || '').trim().slice(0, 300),
            description,
            url: item.link || item.guid || item.id || '',
            imageUrl,
            sourceName: source.name,
            sourceUrl: feed.link || source.url,
            sourceReliability: source.reliability || 7,
            sourceLang: source.lang || 'en',
            category: source.category || 'general',
            publishedAt,
            collectedAt: new Date(),
            raw: {
                guid: item.guid,
                categories: item.categories || [],
            },
        };
    }

    /**
     * Réactive une source désactivée (pour /refresh sources)
     * @param {string} sourceName
     */
    reactivateSource(sourceName) {
        const status = this.sourceStatus.get(sourceName);
        if (status) {
            status.disabled = false;
            status.failCount = 0;
            status.lastError = null;
            logger.info(`[RSS] Source réactivée : ${sourceName}`);
        }
    }

    /**
     * Retourne le statut de toutes les sources
     */
    getSourcesStatus() {
        const result = [];
        for (const source of this.sources) {
            const status = this.sourceStatus.get(source.name) || {};
            result.push({
                name: source.name,
                category: source.category,
                reliability: source.reliability,
                lang: source.lang,
                ok: status.ok ?? true,
                disabled: status.disabled ?? false,
                failCount: status.failCount ?? 0,
                lastError: status.lastError,
                lastCheck: status.lastCheck,
            });
        }
        return result;
    }

    /**
     * Pause async
     * @param {number} ms
     * @private
     */
    _sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

module.exports = RSSCollector;
