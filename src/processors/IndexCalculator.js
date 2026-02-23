// src/processors/IndexCalculator.js
// Calcule l'index de tension mondial et par continent
// Agrège les scores de sévérité des articles récents

'use strict';

const NewsArticle = require('../database/models/NewsArticle');
const logger = require('../utils/logger');
const { CONTINENTS } = require('../config/constants');

class IndexCalculator {
    /**
     * Calcule l'index de tension global (0-100)
     * Basé sur la moyenne pondérée des articles des dernières 24h
     * @returns {Promise<object>} { global: number, continents: {}, lastUpdated: Date }
     */
    async calculate() {
        try {
            const since = new Date(Date.now() - 24 * 60 * 60 * 1000);

            // Récupérer tous les articles récents
            const articles = await NewsArticle.find(
                { collectedAt: { $gte: since } },
                { severity: 1, severityScore: 1, countries: 1, continent: 1, category: 1 }
            ).lean();

            if (articles.length === 0) {
                return {
                    global: 0,
                    continents: this._emptyContinent(),
                    articles: 0,
                    lastUpdated: new Date(),
                };
            }

            // ── Calcul de l'index global ─────────────────────────────────────────
            const globalScore = this._computeIndex(articles);

            // ── Calcul par continent ─────────────────────────────────────────────
            const continentScores = {};
            const allContinents = ['europe', 'moyen-orient', 'asie', 'afrique', 'ameriques', 'oceanie'];

            for (const continent of allContinents) {
                const contArticles = articles.filter(a => a.continent === continent);
                continentScores[continent] = contArticles.length > 0
                    ? this._computeIndex(contArticles)
                    : this._getBaseScore(continent);
            }

            return {
                global: globalScore,
                continents: continentScores,
                articles: articles.length,
                lastUpdated: new Date(),
            };

        } catch (error) {
            logger.error('[IndexCalculator] Erreur calcul :', error.message);
            return {
                global: 0,
                continents: this._emptyContinent(),
                articles: 0,
                lastUpdated: new Date(),
            };
        }
    }

    /**
     * Calcule l'index de tension pour un ensemble d'articles
     * @param {Array} articles
     * @returns {number} 0-100
     * @private
     */
    _computeIndex(articles) {
        if (!articles || articles.length === 0) return 0;

        // Poids par sévérité
        const weights = {
            critical: 1.0,
            high: 0.7,
            medium: 0.4,
            low: 0.2,
            info: 0.05,
        };

        let totalScore = 0;
        let totalWeight = 0;

        for (const article of articles) {
            const score = article.severityScore || 0;
            const weight = weights[article.severity] || 0.1;
            totalScore += score * weight;
            totalWeight += weight;
        }

        if (totalWeight === 0) return 0;

        let index = totalScore / totalWeight;

        // Ajustement selon la quantité d'articles critiques
        const criticalCount = articles.filter(a => a.severity === 'critical').length;
        const highCount = articles.filter(a => a.severity === 'high').length;

        // +5 par article critique (max +25)
        index += Math.min(25, criticalCount * 5);

        // +2 par article alta (max +10)
        index += Math.min(10, highCount * 2);

        return Math.min(100, Math.max(0, Math.round(index)));
    }

    /**
     * Score de base de tensions structurelles par continent
     * (tensions chroniques même sans actualité)
     * @param {string} continent
     * @returns {number}
     * @private
     */
    _getBaseScore(continent) {
        const baselines = {
            'moyen-orient': 45,
            'asie': 30,
            'afrique': 35,
            'europe': 25,
            'ameriques': 20,
            'oceanie': 10,
        };
        return baselines[continent] || 15;
    }

    /**
     * Retourne un objet continent vide avec scores de base
     * @private
     */
    _emptyContinent() {
        return {
            europe: 25,
            'moyen-orient': 45,
            asie: 30,
            afrique: 35,
            ameriques: 20,
            oceanie: 10,
        };
    }

    /**
     * Convertit un score en label et couleur
     * @param {number} score
     * @returns {{ label: string, color: number, emoji: string }}
     */
    static getIndexLabel(score) {
        if (score >= 80) return { label: 'CRITIQUE', color: 0xFF0000, emoji: '🔴', bar: '████████████████████' };
        if (score >= 60) return { label: 'ÉLEVÉ', color: 0xFF8C00, emoji: '🟠', bar: '████████████████░░░░' };
        if (score >= 40) return { label: 'MODÉRÉ', color: 0xFFD700, emoji: '🟡', bar: '████████████░░░░░░░░' };
        if (score >= 20) return { label: 'FAIBLE', color: 0x00C853, emoji: '🟢', bar: '████████░░░░░░░░░░░░' };
        return { label: 'STABLE', color: 0x9E9E9E, emoji: '⚪', bar: '████░░░░░░░░░░░░░░░░' };
    }

    /**
     * Génère une barre de progression texte pour l'index
     * @param {number} score - 0-100
     * @param {number} length - Longueur de la barre (défaut 20)
     * @returns {string}
     */
    static generateBar(score, length = 20) {
        const filled = Math.round((score / 100) * length);
        const empty = length - filled;
        return '█'.repeat(filled) + '░'.repeat(empty);
    }
}

module.exports = IndexCalculator;
