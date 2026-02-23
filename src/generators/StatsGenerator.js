// src/generators/StatsGenerator.js
// Génère les statistiques d'activité du bot
// news/heure/jour, top pays, top catégories, sources actives

'use strict';

const NewsArticle = require('../database/models/NewsArticle');
const ServerConfig = require('../database/models/ServerConfig');
const logger = require('../utils/logger');
const { getCountryInfo } = require('../config/countries');
const { CATEGORIES } = require('../config/categories');

class StatsGenerator {
    /**
     * Génère les statistiques complètes pour un serveur
     * @param {string} guildId
     * @returns {Promise<object>}
     */
    async generate(guildId) {
        try {
            const now = new Date();
            const hour1Ago = new Date(now - 60 * 60 * 1000);
            const day1Ago = new Date(now - 24 * 60 * 60 * 1000);
            const week1Ago = new Date(now - 7 * 24 * 60 * 60 * 1000);

            // ── Articles par période ───────────────────────────────────────────
            const [lastHour, lastDay, lastWeek] = await Promise.all([
                NewsArticle.countDocuments({ collectedAt: { $gte: hour1Ago } }),
                NewsArticle.countDocuments({ collectedAt: { $gte: day1Ago } }),
                NewsArticle.countDocuments({ collectedAt: { $gte: week1Ago } }),
            ]);

            // ── Top pays (dernières 24h) ───────────────────────────────────────
            const topCountriesRaw = await NewsArticle.aggregate([
                { $match: { collectedAt: { $gte: day1Ago }, 'countries.0': { $exists: true } } },
                { $unwind: '$countries' },
                { $group: { _id: '$countries', count: { $sum: 1 } } },
                { $sort: { count: -1 } },
                { $limit: 5 },
            ]);

            const topCountries = topCountriesRaw.map(c => {
                const info = getCountryInfo(c._id);
                return {
                    code: c._id,
                    name: info?.name || c._id,
                    emoji: info?.emoji || '🌐',
                    count: c.count,
                };
            });

            // ── Top catégories (dernières 24h) ───────────────────────────────
            const topCategoriesRaw = await NewsArticle.aggregate([
                { $match: { collectedAt: { $gte: day1Ago } } },
                { $group: { _id: '$category', count: { $sum: 1 } } },
                { $sort: { count: -1 } },
                { $limit: 5 },
            ]);

            const topCategories = topCategoriesRaw.map(c => {
                const catInfo = CATEGORIES[c._id];
                return {
                    id: c._id,
                    label: catInfo?.label?.fr || c._id,
                    emoji: catInfo?.emoji || '📰',
                    count: c.count,
                };
            });

            // ── Distribution de sévérité (dernières 24h) ─────────────────────
            const severityDistRaw = await NewsArticle.aggregate([
                { $match: { collectedAt: { $gte: day1Ago } } },
                { $group: { _id: '$severity', count: { $sum: 1 } } },
            ]);

            const severityDist = {};
            for (const s of severityDistRaw) {
                severityDist[s._id] = s.count;
            }

            // ── Articles critiques non résolus ───────────────────────────────
            const criticalCount = await NewsArticle.countDocuments({
                collectedAt: { $gte: day1Ago },
                severity: 'critical',
            });

            // ── Config serveur ─────────────────────────────────────────────────
            const config = await ServerConfig.findOne({ guildId });

            return {
                period: {
                    lastHour,
                    lastDay,
                    lastWeek,
                },
                topCountries,
                topCategories,
                severityDist,
                criticalCount,
                server: {
                    preset: config?.preset || 'unknown',
                    activeCategories: config?.activeCategories?.length || 0,
                    totalPublished: config?.stats?.totalNewsPublished || 0,
                    publishedToday: config?.stats?.newsPublishedToday || 0,
                },
                generatedAt: now,
            };

        } catch (error) {
            logger.error('[StatsGenerator] Erreur :', error.message);
            return {
                period: { lastHour: 0, lastDay: 0, lastWeek: 0 },
                topCountries: [],
                topCategories: [],
                severityDist: {},
                criticalCount: 0,
                server: {},
                generatedAt: new Date(),
            };
        }
    }

    /**
     * Génère les données d'export CSV
     * @param {string} guildId
     * @param {string} period - 'day' | 'week' | 'month'
     * @returns {Promise<string>} Contenu CSV
     */
    async generateCSV(guildId, period = 'day') {
        const periodMs = {
            day: 24 * 60 * 60 * 1000,
            week: 7 * 24 * 60 * 60 * 1000,
            month: 30 * 24 * 60 * 60 * 1000,
        };

        const since = new Date(Date.now() - (periodMs[period] || periodMs.day));
        const articles = await NewsArticle.find({ collectedAt: { $gte: since } })
            .sort({ publishedAt: -1 })
            .limit(1000)
            .lean();

        const header = 'Date,Titre,Source,Catégorie,Sévérité,Pays,URL\n';
        const rows = articles.map(a => {
            const date = new Date(a.publishedAt).toISOString();
            const title = `"${(a.title || '').replace(/"/g, '""').slice(0, 100)}"`;
            const source = `"${(a.sourceName || '').replace(/"/g, '""')}"`;
            const category = a.category || '';
            const severity = a.severity || '';
            const countries = (a.countries || []).join(';');
            const url = a.url || '';
            return `${date},${title},${source},${category},${severity},${countries},${url}`;
        }).join('\n');

        return header + rows;
    }

    /**
     * Génère les données d'export JSON
     * @param {string} guildId
     * @param {string} period
     * @returns {Promise<object>}
     */
    async generateJSON(guildId, period = 'day') {
        const periodMs = {
            day: 24 * 60 * 60 * 1000,
            week: 7 * 24 * 60 * 60 * 1000,
            month: 30 * 24 * 60 * 60 * 1000,
        };

        const since = new Date(Date.now() - (periodMs[period] || periodMs.day));
        const articles = await NewsArticle.find({ collectedAt: { $gte: since } })
            .sort({ publishedAt: -1 })
            .limit(1000)
            .lean();

        return {
            exportedAt: new Date().toISOString(),
            period,
            guildId,
            count: articles.length,
            articles: articles.map(a => ({
                id: a.articleId,
                title: a.title,
                url: a.url,
                source: a.sourceName,
                category: a.category,
                severity: a.severity,
                severityScore: a.severityScore,
                countries: a.countries,
                continent: a.continent,
                publishedAt: a.publishedAt,
            })),
        };
    }
}

module.exports = StatsGenerator;
