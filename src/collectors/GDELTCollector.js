// src/collectors/GDELTCollector.js
// Collecteur GDELT — événements géopolitiques mondiaux via l'API GDELT 2.0
// Utilise l'API doc.gdeltproject.org pour les événements les plus récents

'use strict';

const axios = require('axios');
const logger = require('../utils/logger');

// API GDELT GKG (Global Knowledge Graph) — JSON
const GDELT_API = 'https://api.gdeltproject.org/api/v2/doc/doc?query=war+conflict+attack&mode=artlist&maxrecords=25&format=json&sort=DateDesc';

class GDELTCollector {
    /**
     * @param {Function} onArticle - Callback dès qu'un nouvel événement GDELT est trouvé
     */
    constructor(onArticle) {
        this.onArticle = onArticle;
        this.seenUrls = new Set();
        this.totalFetched = 0;
        this.lastQuery = null;
    }

    /**
     * Poll l'API GDELT pour les événements récents
     */
    async poll() {
        const queries = [
            'war conflict attack airstrike',
            'nuclear missile weapons',
            'earthquake tsunami disaster',
            'coup protest crisis',
        ];

        for (const query of queries) {
            try {
                await this._fetchQuery(query);
                // Petit délai entre les requêtes GDELT
                await this._sleep(2000);
            } catch (err) {
                logger.debug(`[GDELT] Erreur requête "${query}" :`, err.message);
            }
        }
    }

    /**
     * Effectue une requête GDELT et traite les résultats
     * @param {string} query
     * @private
     */
    async _fetchQuery(query) {
        const url = `https://api.gdeltproject.org/api/v2/doc/doc?query=${encodeURIComponent(query)}&mode=artlist&maxrecords=20&format=json&sort=DateDesc`;

        const response = await axios.get(url, {
            timeout: 20000,
            headers: { 'Accept': 'application/json' },
        });

        const data = response.data;
        if (!data || !data.articles) return;

        for (const article of data.articles) {
            const articleUrl = article.url;
            if (!articleUrl || this.seenUrls.has(articleUrl)) continue;

            this.seenUrls.add(articleUrl);

            // Limiter la mémoire
            if (this.seenUrls.size > 2000) {
                const first = this.seenUrls.values().next().value;
                this.seenUrls.delete(first);
            }

            this.totalFetched++;

            const normalized = this._normalizeArticle(article, query);

            try {
                await this.onArticle(normalized);
            } catch (err) {
                logger.error(`[GDELT] Erreur callback article :`, err.message);
            }
        }
    }

    /**
     * Normalise un article GDELT en article standard
     * @param {object} article
     * @param {string} query
     * @private
     */
    _normalizeArticle(article, query) {
        const publishedAt = article.seendate
            ? new Date(
                article.seendate.replace(
                    /(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})Z/,
                    '$1-$2-$3T$4:$5:$6Z'
                )
            )
            : new Date();

        return {
            title: (article.title || 'GDELT Event').trim().slice(0, 300),
            description: article.title || '',
            url: article.url || '',
            imageUrl: null,
            sourceName: article.domain || 'GDELT',
            sourceUrl: article.url || '',
            sourceReliability: 7,
            sourceLang: article.language?.toLowerCase() || 'en',
            category: this._inferCategory(query),
            publishedAt,
            collectedAt: new Date(),
            meta: {
                gdeltDomain: article.domain,
                gdeltLanguage: article.language,
                gdeltCountry: article.sourcecountry,
                gdeltQuery: query,
            },
        };
    }

    /**
     * Infère la catégorie depuis la requête GDELT
     * @param {string} query
     * @private
     */
    _inferCategory(query) {
        if (query.includes('nuclear') || query.includes('missile')) return 'nuclear';
        if (query.includes('earthquake') || query.includes('disaster')) return 'disasters';
        if (query.includes('war') || query.includes('attack') || query.includes('conflict')) return 'conflicts';
        if (query.includes('coup') || query.includes('crisis')) return 'conflicts';
        return 'general';
    }

    _sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

module.exports = GDELTCollector;
