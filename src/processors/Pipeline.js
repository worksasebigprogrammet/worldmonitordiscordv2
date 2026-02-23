// src/processors/Pipeline.js
// Pipeline central de traitement : collecte → dédoublonnage → catégorisation
// → scoring → traduction → sauvegarde MongoDB → publication Discord

'use strict';

const logger = require('../utils/logger');
const NewsArticle = require('../database/models/NewsArticle');
const Deduplicator = require('./Deduplicator');
const Categorizer = require('./Categorizer');
const SeverityScorer = require('./SeverityScorer');
const Translator = require('./Translator');

class Pipeline {
    /**
     * @param {object} newsPublisher - Instance de NewsPublisher
     * @param {string} defaultLang - Langue par défaut des traductions ('fr')
     */
    constructor(newsPublisher, defaultLang = 'fr') {
        this.newsPublisher = newsPublisher;
        this.defaultLang = defaultLang;

        this.deduplicator = new Deduplicator();
        this.categorizer = new Categorizer();
        this.scorer = new SeverityScorer();
        this.translator = new Translator();

        // Statistiques
        this.stats = {
            received: 0,
            duplicates: 0,
            processed: 0,
            saved: 0,
            published: 0,
            errors: 0,
        };
    }

    /**
     * Point d'entrée du pipeline — appelé par CollectorManager
     * @param {object} rawArticle - Article brut depuis un collecteur
     */
    async process(rawArticle) {
        this.stats.received++;

        try {
            // ── Étape 1 : Dédoublonnage ────────────────────────────────────────
            const { isDuplicate, articleId } = await this.deduplicator.check(rawArticle);
            if (isDuplicate) {
                this.stats.duplicates++;
                return; // Stop → doublon ignoré
            }

            // ── Étape 2 : Catégorisation + détection pays ──────────────────────
            let article = this.categorizer.categorize({ ...rawArticle, articleId });

            // ── Étape 3 : Score de sévérité ────────────────────────────────────
            article = this.scorer.score(article);

            // ── Étape 4 : Traduction FR (si l'article n'est pas déjà en FR) ────
            // On traduit seulement titre + description pour économiser le quota DeepL
            if (article.sourceLang && article.sourceLang !== 'fr' && article.sourceLang !== 'FR') {
                try {
                    const translated = await this.translator.translateArticle(article, 'fr');
                    article.translations = article.translations || {};
                    article.translations.fr = translated;
                } catch (transErr) {
                    logger.debug(`[Pipeline] Traduction ignorée : ${transErr.message}`);
                }
            }

            // ── Étape 5 : Sauvegarde MongoDB ────────────────────────────────────
            let savedArticle;
            try {
                savedArticle = await this._saveToMongoDB(article);
                this.stats.saved++;
            } catch (saveErr) {
                // Doublon MongoDB (race condition) → ignorer silencieusement
                if (saveErr.code === 11000) {
                    this.stats.duplicates++;
                    return;
                }
                logger.error('[Pipeline] Erreur sauvegarde MongoDB :', saveErr.message);
                this.stats.errors++;
                return;
            }

            this.stats.processed++;
            logger.news(`[${article.severity?.toUpperCase()}] ${article.title?.slice(0, 80)} (${article.sourceName})`);

            // ── Étape 6 : Publication Discord ★ IMMÉDIATE ──────────────────────
            if (this.newsPublisher) {
                try {
                    await this.newsPublisher.publish(savedArticle || article);
                    this.stats.published++;
                } catch (pubErr) {
                    logger.error('[Pipeline] Erreur publication :', pubErr.message);
                    this.stats.errors++;
                }
            }

        } catch (error) {
            logger.error('[Pipeline] Erreur traitement article :', error.message);
            this.stats.errors++;
        }
    }

    /**
     * Sauvegarde un article traité dans MongoDB
     * @param {object} article
     * @returns {Promise<object>}
     * @private
     */
    async _saveToMongoDB(article) {
        const doc = new NewsArticle({
            articleId: article.articleId,
            title: article.title,
            description: article.description || '',
            url: article.url,
            imageUrl: article.imageUrl || null,
            sourceName: article.sourceName,
            sourceUrl: article.sourceUrl || '',
            sourceReliability: article.sourceReliability || 7,
            sourceLang: article.sourceLang || 'en',
            category: article.category || 'general',
            countries: article.countries || [],
            continent: article.continent || null,
            severityScore: article.severityScore || 0,
            severity: article.severity || 'info',
            translations: article.translations || {},
            publishedAt: article.publishedAt || new Date(),
            collectedAt: article.collectedAt || new Date(),
        });

        return await doc.save();
    }

    /**
     * Retourne les statistiques du pipeline
     */
    getStats() {
        return {
            ...this.stats,
            dedup: this.deduplicator.getStats(),
            translator: this.translator.getStats(),
            successRate: this.stats.received > 0
                ? ((this.stats.processed / this.stats.received) * 100).toFixed(1) + '%'
                : '0%',
        };
    }
}

module.exports = Pipeline;
