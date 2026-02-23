// src/processors/HotZoneDetector.js
// Détecte les zones géographiques avec activité inhabituelle
// Utilisé pour les alertes et la carte de chaleur

'use strict';

const NewsArticle = require('../database/models/NewsArticle');
const { getCountryInfo } = require('../config/countries');
const logger = require('../utils/logger');

class HotZoneDetector {
    /**
     * Détecte les zones chaudes des dernières 6 heures
     * @returns {Promise<Array>} Liste des zones triées par score décroissant
     */
    async detect() {
        try {
            const since = new Date(Date.now() - 6 * 60 * 60 * 1000);

            // Récupérer les articles récents avec pays et sévérité
            const articles = await NewsArticle.find(
                {
                    collectedAt: { $gte: since },
                    'countries.0': { $exists: true }, // Au moins un pays
                },
                { countries: 1, continent: 1, severity: 1, severityScore: 1, category: 1 }
            ).lean();

            if (articles.length === 0) return [];

            // ── Agréger par pays ──────────────────────────────────────────────
            const countryStats = new Map();

            for (const article of articles) {
                for (const code of (article.countries || [])) {
                    if (!countryStats.has(code)) {
                        countryStats.set(code, {
                            code,
                            count: 0,
                            totalScore: 0,
                            maxScore: 0,
                            critical: 0,
                            high: 0,
                            categories: new Set(),
                        });
                    }
                    const stats = countryStats.get(code);
                    stats.count++;
                    stats.totalScore += article.severityScore || 0;
                    stats.maxScore = Math.max(stats.maxScore, article.severityScore || 0);
                    if (article.severity === 'critical') stats.critical++;
                    if (article.severity === 'high') stats.high++;
                    if (article.category) stats.categories.add(article.category);
                }
            }

            // ── Calculer le heat score par pays ──────────────────────────────
            const zones = [];

            for (const [code, stats] of countryStats) {
                const avgScore = stats.count > 0 ? stats.totalScore / stats.count : 0;
                const heatScore = Math.min(100,
                    avgScore * 0.5 +         // Score moyen des articles
                    stats.maxScore * 0.3 +   // Plus haute sévérité
                    stats.critical * 15 +    // +15 par article critique
                    stats.high * 5 +         // +5 par article élevé
                    Math.min(stats.count, 10) * 2  // +2 par article (max +20)
                );

                const countryInfo = getCountryInfo(code);
                if (!countryInfo) continue;

                zones.push({
                    code,
                    name: countryInfo.name,
                    continent: countryInfo.continent,
                    emoji: countryInfo.emoji,
                    heatScore: Math.round(heatScore),
                    articleCount: stats.count,
                    criticalCount: stats.critical,
                    highCount: stats.high,
                    categories: Array.from(stats.categories),
                });
            }

            // ── Trier par heat score décroissant ─────────────────────────────
            zones.sort((a, b) => b.heatScore - a.heatScore);

            return zones.slice(0, 20); // Top 20

        } catch (error) {
            logger.error('[HotZoneDetector] Erreur :', error.message);
            return [];
        }
    }

    /**
     * Retourne les zones les plus chaudes par continent
     * @param {string} continent
     * @returns {Promise<Array>}
     */
    async detectForContinent(continent) {
        const allZones = await this.detect();
        return allZones.filter(z => z.continent === continent);
    }

    /**
     * Vérifie si un pays est une zone chaude (heatScore > seuil)
     * @param {string} countryCode
     * @param {number} threshold
     * @returns {Promise<boolean>}
     */
    async isHotZone(countryCode, threshold = 50) {
        const zones = await this.detect();
        const zone = zones.find(z => z.code === countryCode);
        return zone ? zone.heatScore >= threshold : false;
    }
}

module.exports = HotZoneDetector;
