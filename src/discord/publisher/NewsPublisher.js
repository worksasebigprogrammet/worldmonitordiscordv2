// src/discord/publisher/NewsPublisher.js
// Publie les articles de news vers les channels Discord appropriés
// Fix natif : routage dans 3 endroits max (pays, catégorie, breaking si critique)
// Utilise la file de priorité pour respecter le rate limit

'use strict';

const { WebhookClient, EmbedBuilder } = require('discord.js');
const logger = require('../../utils/logger');
const queue = require('../../utils/queue');
const { buildNewsEmbed, buildBreakingEmbed } = require('../embeds/newsEmbed');
const ServerConfig = require('../../database/models/ServerConfig');

class NewsPublisher {
    /**
     * @param {object} client - Client Discord.js
     */
    constructor(client) {
        this.client = client;
        this.webhookCache = new Map(); // url → WebhookClient
        this.totalPublished = 0;
        this.totalFailed = 0;
    }

    /**
     * Publie un article vers tous les serveurs actifs
     * @param {object} article - Article enrichi (depuis MongoDB ou brut)
     */
    async publish(article) {
        try {
            // Récupérer tous les serveurs actifs
            const configs = await ServerConfig.find({ active: true });

            for (const config of configs) {
                await this._publishToServer(article, config);
            }
        } catch (error) {
            logger.error('[NewsPublisher] Erreur publication globale :', error.message);
        }
    }

    /**
     * Publie un article vers un serveur spécifique
     * @param {object} article
     * @param {object} serverConfig - Document MongoDB ServerConfig
     * @private
     */
    async _publishToServer(article, serverConfig) {
        try {
            const lang = serverConfig.language || 'fr';
            const guildId = serverConfig.guildId;

            // Vérifier si la catégorie est active pour ce serveur
            if (!this._isCategoryActive(article, serverConfig)) {
                return;
            }

            // Vérifier la sévérité minimale configurée
            if (!this._meetsSeverityThreshold(article, serverConfig)) {
                return;
            }

            // ── Construire l'embed ────────────────────────────────────────────
            const isCritical = article.severity === 'critical';
            const { embed, components } = isCritical
                ? buildBreakingEmbed(article, lang)
                : buildNewsEmbed(article, lang);

            // ── Liste des destinations (max 3) ────────────────────────────────
            // Fix natif Bug 3 : routage dans 3 endroits max
            const destinations = new Set();

            // 1. Channel pays : country-{code_iso_lowercase}
            if (article.countries && article.countries.length > 0) {
                for (const countryCode of article.countries.slice(0, 2)) {
                    const countryKey = `country-${countryCode.toLowerCase()}`;
                    const channelId = serverConfig.channels.get(countryKey);
                    if (channelId) {
                        destinations.add({ channelId, key: countryKey, priority: isCritical ? 'critical' : 'high' });
                    }
                }
            }

            // 2. Channel catégorie globale : ex. 'nucleaire', 'maritime', 'economie-mondiale'
            const catChannelKey = this._getCategoryChannel(article.category);
            if (catChannelKey) {
                const catChannelId = serverConfig.channels.get(catChannelKey);
                if (catChannelId && !this._alreadyTargeted(destinations, catChannelId)) {
                    destinations.add({ channelId: catChannelId, key: catChannelKey, priority: isCritical ? 'critical' : 'high' });
                }
            }

            // 3. #breaking-news si critique
            if (isCritical) {
                const breakingId = serverConfig.channels.get('breaking-news');
                if (breakingId && !this._alreadyTargeted(destinations, breakingId)) {
                    destinations.add({ channelId: breakingId, key: 'breaking-news', priority: 'critical' });
                }
            }

            if (destinations.size === 0) {
                // Fallback : #breaking-news par défaut
                const breakingId = serverConfig.channels.get('breaking-news');
                if (breakingId) {
                    destinations.add({ channelId: breakingId, key: 'breaking-news', priority: 'normal' });
                }
            }

            // ── Publier dans chaque destination ───────────────────────────────
            const postedChannels = [];

            for (const dest of destinations) {
                const priority = dest.priority || 'normal';

                queue.enqueue(async () => {
                    try {
                        const webhookUrl = serverConfig.webhooks.get(dest.key);
                        if (webhookUrl) {
                            await this._sendViaWebhook(webhookUrl, embed, components, article.sourceName);
                        } else {
                            await this._sendViaChannel(dest.channelId, embed, components);
                        }
                        postedChannels.push(dest.channelId);
                        this.totalPublished++;
                    } catch (sendErr) {
                        logger.error(`[NewsPublisher] Erreur envoi channel ${dest.channelId} :`, sendErr.message);
                        this.totalFailed++;
                    }
                }, priority, `news-${guildId}-${dest.key}`);
            }

            // ── Mentionner le rôle si critique ───────────────────────────────
            if (isCritical) {
                const criticalRoleId = serverConfig.roles.get('Alerte-Critique');
                if (criticalRoleId) {
                    const breakingChannelId = serverConfig.channels.get('breaking-news');
                    if (breakingChannelId) {
                        queue.enqueue(async () => {
                            try {
                                const channel = await this.client.channels.fetch(breakingChannelId);
                                if (channel) {
                                    await channel.send({ content: `<@&${criticalRoleId}> 🚨 Alerte Critique`, allowedMentions: { roles: [criticalRoleId] } });
                                }
                            } catch (e) { /* ignore */ }
                        }, 'critical', `alert-role-${guildId}`);
                    }
                }
            }

            // ── Incrémenter stats serveur ─────────────────────────────────────
            try {
                await serverConfig.incrementNewsCount();
            } catch (e) { /* non-bloquant */ }

        } catch (error) {
            logger.error(`[NewsPublisher] Erreur serveur ${serverConfig.guildId} :`, error.message);
        }
    }

    /**
     * Envoie via webhook (plus performant, pas de rate-limit bot)
     * @private
     */
    async _sendViaWebhook(webhookUrl, embed, components, username) {
        let webhook = this.webhookCache.get(webhookUrl);
        if (!webhook) {
            webhook = new WebhookClient({ url: webhookUrl });
            this.webhookCache.set(webhookUrl, webhook);
        }

        await webhook.send({
            username: username || 'WorldMonitor',
            avatarURL: 'https://i.imgur.com/AfFp7pu.png',
            embeds: [embed],
            components,
        });
    }

    /**
     * Envoie via channel standard (fallback)
     * @private
     */
    async _sendViaChannel(channelId, embed, components) {
        const channel = await this.client.channels.fetch(channelId);
        if (!channel || !channel.isTextBased()) {
            throw new Error(`Channel ${channelId} introuvable ou non-textuel`);
        }
        await channel.send({ embeds: [embed], components });
    }

    /**
     * Vérifie si la catégorie de l'article est active pour ce serveur
     * @private
     */
    _isCategoryActive(article, config) {
        if (!config.activeCategories || config.activeCategories.length === 0) return true;

        const techCategories = ['tech_ai', 'tech_hardware', 'tech_cyber', 'tech_general', 'tech_gaming', 'tech_crypto'];

        // Si tech et module tech désactivé → skip
        if (techCategories.includes(article.category) && !config.techConfig?.enabled) {
            return false;
        }

        // Catégories mondiales toujours actives sauf si filtrées explicitement
        return config.activeCategories.includes(article.category) ||
            config.activeCategories.includes('all') ||
            !config.activeCategories.includes(article.category) === false;
    }

    /**
     * Vérifie si la sévérité de l'article dépasse le minimum configuré
     * @private
     */
    _meetsSeverityThreshold(article, config) {
        const severityOrder = ['info', 'low', 'medium', 'high', 'critical'];
        const min = config.settings?.minSeverityToPost || 'low';
        const minIdx = severityOrder.indexOf(min);
        const artIdx = severityOrder.indexOf(article.severity || 'info');
        return artIdx >= minIdx;
    }

    /**
     * Retourne le nom du channel Discord pour une catégorie
     * @param {string} category
     * @returns {string|null}
     * @private
     */
    _getCategoryChannel(category) {
        const mapping = {
            conflicts: 'breaking-news',
            military: 'mouvements-militaires',
            nuclear: 'nucleaire',
            maritime: 'maritime',
            disasters: 'catastrophes-naturelles',
            economy: 'economie-mondiale',
            health: 'breaking-news',
            environment: 'breaking-news',
            tech_ai: 'tech-ai',
            tech_hardware: 'tech-hardware',
            tech_cyber: 'tech-cyber',
            tech_general: 'tech-general',
            tech_gaming: 'tech-gaming',
            tech_crypto: 'tech-crypto',
            general: 'breaking-news',
        };
        return mapping[category] || null;
    }

    /**
     * Vérifie si un channelId est déjà ciblé
     * @private
     */
    _alreadyTargeted(destinations, channelId) {
        for (const dest of destinations) {
            if (dest.channelId === channelId) return true;
        }
        return false;
    }

    /**
     * Statistiques du publisher
     */
    getStats() {
        return {
            totalPublished: this.totalPublished,
            totalFailed: this.totalFailed,
            webhooksCached: this.webhookCache.size,
            queueStats: queue.getStats(),
        };
    }
}

module.exports = NewsPublisher;
