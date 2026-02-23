// src/database/models/NewsArticle.js
// Modèle MongoDB pour les articles de news collectés
// TTL automatique de 24h via index MongoDB

'use strict';

const mongoose = require('mongoose');

const NewsArticleSchema = new mongoose.Schema(
    {
        // ── Identifiant unique (hash du titre + source)
        articleId: {
            type: String,
            required: true,
            unique: true,
            index: true,
        },

        // ── Contenu de l'article
        title: { type: String, required: true, maxlength: 500 },
        description: { type: String, default: '', maxlength: 2000 },
        content: { type: String, default: '' },
        url: { type: String, required: true },

        // ── Image de l'article
        imageUrl: { type: String, default: null },

        // ── Source
        sourceName: { type: String, required: true },
        sourceUrl: { type: String, default: '' },
        sourceReliability: { type: Number, default: 7, min: 1, max: 10 },
        sourceLang: { type: String, default: 'en' },

        // ── Classification
        category: {
            type: String,
            enum: ['general', 'conflicts', 'military', 'nuclear', 'maritime', 'disasters',
                'economy', 'health', 'environment', 'tech_ai', 'tech_hardware',
                'tech_cyber', 'tech_general', 'tech_gaming', 'tech_crypto'],
            default: 'general',
        },

        // ── Géographie
        countries: { type: [String], default: [] },      // codes ISO A2
        continent: { type: String, default: null },

        // ── Sévérité calculée (0-100)
        severityScore: { type: Number, default: 0, min: 0, max: 100 },
        severity: {
            type: String,
            enum: ['critical', 'high', 'medium', 'low', 'info'],
            default: 'info',
        },

        // ── Traductions disponibles
        translations: {
            fr: { title: String, description: String },
            en: { title: String, description: String },
            es: { title: String, description: String },
            de: { title: String, description: String },
            ar: { title: String, description: String },
        },

        // ── Dédoublonnage
        duplicateCount: { type: Number, default: 1 },
        duplicateSources: { type: [String], default: [] },

        // ── Publication
        publishedAt: { type: Date, default: Date.now },
        collectedAt: { type: Date, default: Date.now },
        postedToChannels: { type: [String], default: [] },

        // ── Résumé généré
        summary: { type: String, default: null },

        // ── Discord message IDs (pour éventuels édits)
        discordMessageIds: { type: Map, of: String, default: {} },
    },
    {
        timestamps: true,
        versionKey: false,
    }
);

// ─── TTL automatique : suppression après NEWS_TTL_HOURS ──────────────────────
const ttlHours = parseInt(process.env.NEWS_TTL_HOURS || '24', 10);
NewsArticleSchema.index({ collectedAt: 1 }, { expireAfterSeconds: ttlHours * 3600 });

// ─── Index de recherche ───────────────────────────────────────────────────────
NewsArticleSchema.index({ severity: 1, publishedAt: -1 });
NewsArticleSchema.index({ category: 1, publishedAt: -1 });
NewsArticleSchema.index({ countries: 1, publishedAt: -1 });
NewsArticleSchema.index({ title: 'text', description: 'text' });

/**
 * Génère un ID unique pour l'article basé sur le titre et la source
 * @param {string} title
 * @param {string} sourceName
 * @returns {string}
 */
NewsArticleSchema.statics.generateId = function (title, sourceName) {
    const crypto = require('crypto');
    const normalized = (title + sourceName).toLowerCase().replace(/\s+/g, '');
    return crypto.createHash('md5').update(normalized).digest('hex');
};

const NewsArticle = mongoose.model('NewsArticle', NewsArticleSchema);

module.exports = NewsArticle;
