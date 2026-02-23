// src/database/models/ServerConfig.js
// Modèle MongoDB pour la configuration par serveur Discord
// CRITIQUE : toujours utiliser ServerConfig.findOne({ guildId }) — jamais sans filtre

'use strict';

const mongoose = require('mongoose');

const ServerConfigSchema = new mongoose.Schema(
    {
        // ── Identifiant unique du serveur Discord
        guildId: {
            type: String,
            required: true,
            unique: true,
            index: true,
        },

        // ── Preset de configuration
        preset: {
            type: String,
            enum: ['beginner', 'medium', 'experienced', 'expert'],
            default: 'beginner',
        },

        // ── Langue du serveur
        language: {
            type: String,
            enum: ['fr', 'en', 'es', 'de', 'ar'],
            default: 'fr',
        },

        // ── Continents actifs
        activeContinent: {
            type: [String],
            default: [],
        },

        // ── Catégories actives
        activeCategories: {
            type: [String],
            default: ['conflicts', 'military', 'disasters'],
        },

        // ── Map des channels : { 'breaking-news': channelId, 'country-fr': channelId, ... }
        channels: {
            type: Map,
            of: String,
            default: {},
        },

        // ── Map des webhooks : { channelName: webhookUrl }
        webhooks: {
            type: Map,
            of: String,
            default: {},
        },

        // ── Map des rôles : { 'Alerte-Critique': roleId, ... }
        roles: {
            type: Map,
            of: String,
            default: {},
        },

        // ── IDs des messages à éditer (index, briefing, carte)
        indexMessageId: { type: String, default: null },
        briefingMessageId: { type: String, default: null },
        mapMessageId: { type: String, default: null },

        // ── Index par continent (pour édition)
        continentIndexMessageIds: {
            type: Map,
            of: String,
            default: {},
        },

        // ── Configuration Tech Monitor
        techConfig: {
            enabled: { type: Boolean, default: false },
            preset: { type: String, enum: ['basic', 'standard', 'full'], default: 'standard' },
            channels: { type: Map, of: String, default: {} },
            webhooks: { type: Map, of: String, default: {} },
        },

        // ── Paramètres personnalisés
        settings: {
            briefingInterval: { type: Number, default: 6 },       // heures
            collectionInterval: { type: Number, default: 60 },    // secondes
            maxNewsPerHour: { type: Number, default: 30 },
            minSeverityToPost: { type: String, default: 'low' },
            deduplicationEnabled: { type: Boolean, default: true },
            translationEnabled: { type: Boolean, default: true },
        },

        // ── Statistiques d'activité
        stats: {
            totalNewsPublished: { type: Number, default: 0 },
            newsPublishedToday: { type: Number, default: 0 },
            lastResetDate: { type: Date, default: Date.now },
        },

        // ── Statut d'activité
        active: { type: Boolean, default: true },
    },
    {
        timestamps: true,
        versionKey: false,
    }
);

// ─── Index composites ─────────────────────────────────────────────────────────
ServerConfigSchema.index({ guildId: 1 }, { unique: true });

// ─── Méthodes utilitaires ─────────────────────────────────────────────────────

/**
 * Retourne l'ID d'un channel par son nom
 * @param {string} channelName
 * @returns {string|null}
 */
ServerConfigSchema.methods.getChannelId = function (channelName) {
    return this.channels.get(channelName) || null;
};

/**
 * Retourne l'ID d'un rôle par son nom
 * @param {string} roleName
 * @returns {string|null}
 */
ServerConfigSchema.methods.getRoleId = function (roleName) {
    return this.roles.get(roleName) || null;
};

/**
 * Retourne l'URL d'un webhook par son nom de channel
 * @param {string} channelName
 * @returns {string|null}
 */
ServerConfigSchema.methods.getWebhook = function (channelName) {
    return this.webhooks.get(channelName) || null;
};

/**
 * Incrémente le compteur de news publiées
 */
ServerConfigSchema.methods.incrementNewsCount = async function () {
    const today = new Date();
    const lastReset = this.stats.lastResetDate;

    // Reset quotidien
    if (lastReset.toDateString() !== today.toDateString()) {
        this.stats.newsPublishedToday = 0;
        this.stats.lastResetDate = today;
    }

    this.stats.totalNewsPublished++;
    this.stats.newsPublishedToday++;
    await this.save();
};

const ServerConfig = mongoose.model('ServerConfig', ServerConfigSchema);

module.exports = ServerConfig;
