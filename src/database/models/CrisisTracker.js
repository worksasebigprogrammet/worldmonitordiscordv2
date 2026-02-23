// src/database/models/CrisisTracker.js
// Modèle MongoDB pour le suivi des crises par serveur Discord

'use strict';

const mongoose = require('mongoose');

const CrisisTrackerSchema = new mongoose.Schema(
    {
        // ── Identifiants
        guildId: { type: String, required: true, index: true },
        crisisId: { type: String, required: true, unique: true },

        // ── Informations de la crise
        name: { type: String, required: true, maxlength: 100 },
        description: { type: String, default: '', maxlength: 1000 },
        country: { type: String, default: null },
        continent: { type: String, default: null },
        category: { type: String, default: 'conflicts' },

        // ── Sévérité
        severity: {
            type: String,
            enum: ['critical', 'high', 'medium', 'low'],
            default: 'high',
        },

        // ── Statut
        status: {
            type: String,
            enum: ['active', 'monitoring', 'resolved'],
            default: 'active',
        },

        // ── Channel dédié à la crise
        channelId: { type: String, default: null },
        channelName: { type: String, default: null },

        // ── Message de crise épinglé
        pinnedMessageId: { type: String, default: null },

        // ── Articles liés à la crise
        linkedArticles: { type: [String], default: [] },  // articleIds

        // ── Mots-clés de la crise pour auto-détection
        keywords: { type: [String], default: [] },

        // ── Timeline des événements
        timeline: [
            {
                date: { type: Date, default: Date.now },
                event: { type: String, required: true },
                severity: { type: String, default: 'medium' },
                articleId: { type: String, default: null },
            },
        ],

        // ── Créateur
        createdBy: { type: String, default: null },  // userId Discord

        // ── Dates
        startedAt: { type: Date, default: Date.now },
        resolvedAt: { type: Date, default: null },
    },
    {
        timestamps: true,
        versionKey: false,
    }
);

// ─── Index composites ─────────────────────────────────────────────────────────
CrisisTrackerSchema.index({ guildId: 1, status: 1 });
CrisisTrackerSchema.index({ guildId: 1, crisisId: 1 });

/**
 * Génère un ID unique pour la crise
 * @param {string} guildId
 * @param {string} name
 * @returns {string}
 */
CrisisTrackerSchema.statics.generateId = function (guildId, name) {
    const timestamp = Date.now().toString(36);
    const normalized = name.toLowerCase().replace(/\s+/g, '-').slice(0, 20);
    return `${guildId.slice(-4)}-${normalized}-${timestamp}`;
};

const CrisisTracker = mongoose.model('CrisisTracker', CrisisTrackerSchema);

module.exports = CrisisTracker;
