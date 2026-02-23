// src/database/models/UserFavorite.js
// Modèle MongoDB pour les favoris des utilisateurs Discord

'use strict';

const mongoose = require('mongoose');

const UserFavoriteSchema = new mongoose.Schema(
    {
        // ── Identifiants Discord
        userId: { type: String, required: true, index: true },
        guildId: { type: String, required: true, index: true },

        // ── Article favori
        articleId: { type: String, required: true },
        title: { type: String, required: true },
        url: { type: String, required: true },
        sourceName: { type: String, default: '' },
        category: { type: String, default: 'general' },
        severity: { type: String, default: 'info' },
        countries: { type: [String], default: [] },
        publishedAt: { type: Date, default: Date.now },

        // ── Date d'ajout aux favoris
        savedAt: { type: Date, default: Date.now },

        // ── Note personnelle de l'utilisateur
        note: { type: String, default: null, maxlength: 500 },
    },
    {
        timestamps: true,
        versionKey: false,
    }
);

// ─── Index unique : un utilisateur ne peut pas sauvegarder le même article deux fois
UserFavoriteSchema.index({ userId: 1, guildId: 1, articleId: 1 }, { unique: true });

// ─── TTL : suppression des favoris après 30 jours d'inactivité
UserFavoriteSchema.index({ savedAt: 1 }, { expireAfterSeconds: 30 * 24 * 3600 });

const UserFavorite = mongoose.model('UserFavorite', UserFavoriteSchema);

module.exports = UserFavorite;
