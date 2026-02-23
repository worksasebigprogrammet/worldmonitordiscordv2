// src/discord/publisher/BriefingPublisher.js
// Publie le briefing quotidien dans le channel #briefing-quotidien
// Lancé par cron toutes les Nh (config par défaut : 6h)

'use strict';

const { EmbedBuilder } = require('discord.js');
const logger = require('../../utils/logger');
const queue = require('../../utils/queue');
const ServerConfig = require('../../database/models/ServerConfig');
const NewsArticle = require('../../database/models/NewsArticle');
const { CATEGORIES } = require('../../config/categories');
const { getCountryInfo } = require('../../config/countries');
const IndexCalculator = require('../../processors/IndexCalculator');
const { buildIndexEmbed } = require('../embeds/newsEmbed');

class BriefingPublisher {
    constructor(client) {
        this.client = client;
        this.totalPublished = 0;
    }

    /**
     * Publie un briefing dans tous les serveurs actifs
     */
    async publishAll() {
        logger.info('[Briefing] Démarrage pubilcation briefings...');
        const configs = await ServerConfig.find({ active: true });
        let count = 0;

        for (const config of configs) {
            try {
                await this._publishToServer(config);
                count++;
            } catch (err) {
                logger.error(`[Briefing] Erreur serveur ${config.guildId} :`, err.message);
            }
        }

        logger.info(`[Briefing] ${count}/${configs.length} briefings publiés`);
    }

    /**
     * Publie le briefing pour un serveur spécifique
     * @param {object} config - ServerConfig
     * @private
     */
    async _publishToServer(config) {
        const channelId = config.channels.get('briefing-quotidien');
        if (!channelId) return; // Pas de channel briefing configuré

        const lang = config.language || 'fr';
        const hours = config.settings?.briefingInterval || 6;

        // Récupérer les articles des dernières N heures
        const since = new Date(Date.now() - hours * 60 * 60 * 1000);
        const articles = await NewsArticle.find({ collectedAt: { $gte: since } })
            .sort({ severityScore: -1 })
            .limit(15)
            .lean();

        if (articles.length === 0) {
            logger.debug(`[Briefing] Aucun article pour ${config.guildId}`);
            return;
        }

        // ── Calculer l'index ───────────────────────────────────────────────
        const calculator = new IndexCalculator();
        const indexData = await calculator.calculate();

        // ── Construire le briefing principal ──────────────────────────────
        const embed = this._buildBriefingEmbed(articles, indexData, lang, hours);

        // ── Editer le message précédent ou en créer un nouveau ────────────
        queue.enqueue(async () => {
            try {
                const channel = await this.client.channels.fetch(channelId);
                if (!channel || !channel.isTextBased()) return;

                // Essayer d'éditer le message existant
                if (config.briefingMessageId) {
                    try {
                        const oldMsg = await channel.messages.fetch(config.briefingMessageId);
                        await oldMsg.edit({ embeds: [embed] });
                        logger.publisher('briefing-quotidien', `Briefing édité (${config.guildId})`);
                        return;
                    } catch (e) {
                        // Message inexistant → créer un nouveau
                        logger.debug('[Briefing] Ancien message introuvable — création nouveau');
                    }
                }

                // Créer un nouveau message
                const msg = await channel.send({ embeds: [embed] });
                await msg.pin().catch(() => { }); // Épingler, ignorer si erreur

                // Sauvegarder l'ID du nouveau message
                config.briefingMessageId = msg.id;
                await config.save();
                this.totalPublished++;
                logger.publisher('briefing-quotidien', `Nouveau briefing créé (${config.guildId})`);

            } catch (err) {
                logger.error(`[Briefing] Erreur envoi ${channelId} :`, err.message);
            }
        }, 'normal', `briefing-${config.guildId}`);
    }

    /**
     * Construit l'embed du briefing quotidien
     * @private
     */
    _buildBriefingEmbed(articles, indexData, lang, hours) {
        const now = new Date();
        const isFr = lang === 'fr';
        const { global: globalScore } = indexData;
        const { label, color, emoji } = IndexCalculator.getIndexLabel(globalScore);
        const bar = IndexCalculator.generateBar(globalScore);

        const title = isFr
            ? `📋 Briefing des ${hours} dernières heures`
            : `📋 ${hours}H Briefing`;

        const dateStr = now.toLocaleDateString(isFr ? 'fr-FR' : 'en-US', {
            weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
            hour: '2-digit', minute: '2-digit',
        });

        // Grouper par sévérité
        const critical = articles.filter(a => a.severity === 'critical');
        const high = articles.filter(a => a.severity === 'high');
        const others = articles.filter(a => !['critical', 'high'].includes(a.severity));

        let description = [
            `**${emoji} Index Global : ${globalScore}/100 — ${label}**`,
            `\`${bar}\``,
            '',
            isFr ? `📅 *${dateStr}*` : `📅 *${dateStr}*`,
            '',
            isFr
                ? `> 📊 **${articles.length}** événements analysés | **${critical.length}** critiques | **${high.length}** élevés`
                : `> 📊 **${articles.length}** events | **${critical.length}** critical | **${high.length}** high`,
        ].join('\n');

        const embed = new EmbedBuilder()
            .setTitle(title)
            .setDescription(description)
            .setColor(color)
            .setTimestamp(now)
            .setFooter({
                text: isFr
                    ? `WorldMonitor · Mis à jour toutes les ${hours}h`
                    : `WorldMonitor · Updated every ${hours}h`,
            });

        // ── Articles critiques ──────────────────────────────────────────────
        if (critical.length > 0) {
            const fieldVal = critical.slice(0, 5).map(a => {
                const cats = CATEGORIES[a.category];
                const catEmoji = cats?.emoji || '📰';
                return `${catEmoji} **${a.title.slice(0, 80)}** — *${a.sourceName}*`;
            }).join('\n');

            embed.addFields([{
                name: isFr ? '🔴 ALERTES CRITIQUES' : '🔴 CRITICAL ALERTS',
                value: fieldVal.slice(0, 1024),
                inline: false,
            }]);
        }

        // ── Articles élevés ───────────────────────────────────────────────
        if (high.length > 0) {
            const fieldVal = high.slice(0, 5).map(a => {
                const cats = CATEGORIES[a.category];
                const catEmoji = cats?.emoji || '📰';
                return `${catEmoji} ${a.title.slice(0, 80)} — *${a.sourceName}*`;
            }).join('\n');

            embed.addFields([{
                name: isFr ? '🟠 IMPORTANCE ÉLEVÉE' : '🟠 HIGH IMPORTANCE',
                value: fieldVal.slice(0, 1024),
                inline: false,
            }]);
        }

        // ── Autres actualités ─────────────────────────────────────────────
        if (others.length > 0) {
            const fieldVal = others.slice(0, 5).map(a => {
                return `• ${a.title.slice(0, 80)} *(${a.sourceName})*`;
            }).join('\n');

            embed.addFields([{
                name: isFr ? '📰 Autres actualités' : '📰 Other news',
                value: fieldVal.slice(0, 1024),
                inline: false,
            }]);
        }

        return embed;
    }
}

module.exports = BriefingPublisher;
