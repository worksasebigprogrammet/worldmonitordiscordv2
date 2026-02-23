// src/collectors/GoogleNewsCollector.js
// Collecteur Google News via RSS — différents topics géopolitiques
// Utilise les flux RSS publics de Google News (sans API key)

'use strict';

const RSSParser = require('rss-parser');
const logger = require('../utils/logger');

const parser = new RSSParser({
    timeout: 15000,
    headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        'Accept-Language': 'fr-FR,fr;q=0.9,en-US;q=0.8,en;q=0.7',
    },
});

// Requêtes Google News prédéfinies (sujets géopolitiques majeurs)
const GOOGLE_NEWS_QUERIES = [
    { q: 'guerre conflit militaire', hl: 'fr', gl: 'FR', ceid: 'FR:fr', category: 'conflicts' },
    { q: 'war conflict attack', hl: 'en', gl: 'US', ceid: 'US:en', category: 'conflicts' },
    { q: 'nuclear missile weapons', hl: 'en', gl: 'US', ceid: 'US:en', category: 'nuclear' },
    { q: 'earthquake tsunami volcano disaster', hl: 'en', gl: 'US', ceid: 'US:en', category: 'disasters' },
    { q: 'géopolitique crise diplomatie', hl: 'fr', gl: 'FR', ceid: 'FR:fr', category: 'conflicts' },
    { q: 'cyberattack ransomware data breach', hl: 'en', gl: 'US', ceid: 'US:en', category: 'tech_cyber' },
];

class GoogleNewsCollector {
    /**
     * @param {Function} onArticle - Callback dès qu'un article est trouvé
     */
    constructor(onArticle) {
        this.onArticle = onArticle;
        this.seenUrls = new Set();
        this.totalFetched = 0;
        this.failCount = 0;
    }

    /**
     * Poll Google News pour tous les sujets configurés
     */
    async poll() {
        logger.debug(`[GoogleNews] Polling ${GOOGLE_NEWS_QUERIES.length} requêtes`);

        for (const query of GOOGLE_NEWS_QUERIES) {
            try {
                await this._fetchQuery(query);
                await this._sleep(3000); // 3s entre chaque requête
            } catch (err) {
                logger.debug(`[GoogleNews] Erreur requête "${query.q}" :`, err.message);
                this.failCount++;
            }
        }
    }

    /**
     * Récupère les news pour une requête donnée
     * @param {object} query
     * @private
     */
    async _fetchQuery(query) {
        const url = `https://news.google.com/rss/search?q=${encodeURIComponent(query.q)}&hl=${query.hl}&gl=${query.gl}&ceid=${query.ceid}`;

        const feed = await parser.parseURL(url);
        if (!feed || !feed.items) return;

        for (const item of feed.items) {
            // Google News a souvent des URLs de redirection internes
            const finalUrl = item.link || item.guid || '';
            if (!finalUrl || this.seenUrls.has(finalUrl)) continue;

            this.seenUrls.add(finalUrl);

            // Limiter la mémoire
            if (this.seenUrls.size > 2000) {
                const first = this.seenUrls.values().next().value;
                this.seenUrls.delete(first);
            }

            this.totalFetched++;
            const article = this._normalizeItem(item, query);

            try {
                await this.onArticle(article);
            } catch (err) {
                logger.error('[GoogleNews] Erreur callback :', err.message);
            }
        }
    }

    /**
     * Normalise un item Google News
     * @param {object} item
     * @param {object} query
     * @private
     */
    _normalizeItem(item, query) {
        let description = item.contentSnippet || item.summary || '';
        description = description.replace(/<[^>]*>/g, '').trim().slice(0, 500);

        // Extraire la source depuis le titre Google News (format "Titre - Source")
        const titleParts = (item.title || '').split(' - ');
        const title = titleParts.slice(0, -1).join(' - ').trim() || item.title || '';
        const sourceName = titleParts[titleParts.length - 1]?.trim() || 'Google News';

        let publishedAt = new Date();
        if (item.pubDate || item.isoDate) {
            const parsed = new Date(item.pubDate || item.isoDate);
            if (!isNaN(parsed.getTime())) publishedAt = parsed;
        }

        return {
            title: title.slice(0, 300),
            description,
            url: item.link || item.guid || '',
            imageUrl: null,
            sourceName,
            sourceUrl: 'https://news.google.com',
            sourceReliability: 7,
            sourceLang: query.hl.split('-')[0] || 'en',
            category: query.category || 'general',
            publishedAt,
            collectedAt: new Date(),
        };
    }

    _sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

module.exports = GoogleNewsCollector;
