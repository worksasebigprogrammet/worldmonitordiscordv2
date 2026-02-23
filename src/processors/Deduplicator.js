// src/processors/Deduplicator.js
// Dédoublonnage des articles par similarité Levenshtein
// Similarité > 0.7 = doublon → incrémenter sources, ne pas reposter

'use strict';

const stringSimilarity = require('string-similarity');
const NewsArticle = require('../database/models/NewsArticle');
const logger = require('../utils/logger');
const { DEDUP } = require('../config/constants');

class Deduplicator {
    constructor() {
        // Cache en mémoire des titres récents (plus rapide que MongoDB pour la comparaison)
        // { articleId: { title: string, collectedAt: Date } }
        this.recentTitles = new Map();
        this.CACHE_SIZE = 500;   // Garder les 500 derniers titres en mémoire
        this.CACHE_TTL = 24 * 60 * 60 * 1000; // 24h
        this.totalDuplicates = 0;

        // Nettoyage périodique du cache
        setInterval(() => this._cleanCache(), 60 * 60 * 1000); // Toutes les heures
    }

    /**
     * Vérifie si un article est un doublon
     * Retourne null si doublon, sinon l'article avec son ID unique
     * @param {object} rawArticle - Article brut du collecteur
     * @returns {{ isDuplicate: boolean, articleId: string, existingArticle?: object }}
     */
    async check(rawArticle) {
        const title = this._normalizeTitle(rawArticle.title);
        if (!title) return { isDuplicate: false, articleId: this._generateId(rawArticle) };

        const articleId = this._generateId(rawArticle);

        // 1. Vérification par ID exact dans MongoDB
        try {
            const existing = await NewsArticle.findOne({ articleId });
            if (existing) {
                // Doublon exact — incrémenter le compteur de sources
                await NewsArticle.updateOne(
                    { articleId },
                    {
                        $inc: { duplicateCount: 1 },
                        $addToSet: { duplicateSources: rawArticle.sourceName },
                    }
                );
                this.totalDuplicates++;
                logger.debug(`[Dedup] Doublon exact : "${rawArticle.title.slice(0, 60)}" (${rawArticle.sourceName})`);
                return { isDuplicate: true, articleId, existingArticle: existing };
            }
        } catch (err) {
            logger.error('[Dedup] Erreur MongoDB check :', err.message);
        }

        // 2. Vérification par similarité Levenshtein dans le cache en mémoire
        const cachedTitles = Array.from(this.recentTitles.values()).map(v => v.title);
        if (cachedTitles.length > 0) {
            const { bestMatch } = stringSimilarity.findBestMatch(title, cachedTitles);

            if (bestMatch.rating > DEDUP.SIMILARITY_THRESHOLD) {
                this.totalDuplicates++;
                logger.debug(`[Dedup] Doublon similaire (${(bestMatch.rating * 100).toFixed(0)}%) : "${title.slice(0, 60)}"`);

                // Trouver l'article original et incrémenter son compteur
                try {
                    await NewsArticle.updateOne(
                        { title: { $regex: bestMatch.target.slice(0, 50), $options: 'i' } },
                        {
                            $inc: { duplicateCount: 1 },
                            $addToSet: { duplicateSources: rawArticle.sourceName },
                        }
                    );
                } catch (err) {
                    logger.debug('[Dedup] Erreur mise à jour doublon similaire :', err.message);
                }

                return { isDuplicate: true, articleId };
            }
        }

        // 3. Vérification par URL dans le cache
        const urlExists = Array.from(this.recentTitles.values()).some(v => v.url === rawArticle.url);
        if (urlExists && rawArticle.url) {
            this.totalDuplicates++;
            return { isDuplicate: true, articleId };
        }

        // Pas de doublon — ajouter au cache
        this._addToCache(articleId, title, rawArticle.url);

        return { isDuplicate: false, articleId };
    }

    /**
     * Génère un ID unique basé sur le titre normalisé + source
     * @param {object} article
     * @returns {string}
     * @private
     */
    _generateId(article) {
        const crypto = require('crypto');
        const normalized = this._normalizeTitle(article.title) + (article.sourceName || '');
        return crypto.createHash('md5').update(normalized).digest('hex');
    }

    /**
     * Normalise un titre pour la comparaison (minuscules, sans ponctuation)
     * @param {string} title
     * @returns {string}
     * @private
     */
    _normalizeTitle(title) {
        if (!title) return '';
        return title
            .toLowerCase()
            .replace(/[^\w\s]/g, ' ')
            .replace(/\s+/g, ' ')
            .trim()
            .slice(0, DEDUP.TITLE_MAX_LENGTH);
    }

    /**
     * Ajoute un titre au cache en mémoire
     * @param {string} id
     * @param {string} title
     * @param {string} url
     * @private
     */
    _addToCache(id, title, url) {
        // Supprimer les plus anciens si le cache est plein
        if (this.recentTitles.size >= this.CACHE_SIZE) {
            const firstKey = this.recentTitles.keys().next().value;
            this.recentTitles.delete(firstKey);
        }
        this.recentTitles.set(id, { title, url, addedAt: Date.now() });
    }

    /**
     * Nettoie les entrées du cache expirées
     * @private
     */
    _cleanCache() {
        const cutoff = Date.now() - this.CACHE_TTL;
        let removed = 0;
        for (const [key, value] of this.recentTitles) {
            if (value.addedAt < cutoff) {
                this.recentTitles.delete(key);
                removed++;
            }
        }
        if (removed > 0) {
            logger.debug(`[Dedup] Cache nettoyé : ${removed} entrées supprimées`);
        }
    }

    /**
     * Statistiques du déduplicateur
     */
    getStats() {
        return {
            cacheSize: this.recentTitles.size,
            totalDuplicates: this.totalDuplicates,
            threshold: DEDUP.SIMILARITY_THRESHOLD,
        };
    }
}

module.exports = Deduplicator;
