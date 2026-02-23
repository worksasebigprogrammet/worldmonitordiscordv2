// src/discord/commands/status.js
// Commande /status — Affiche l'état complet du bot

'use strict';

const {
    SlashCommandBuilder,
    EmbedBuilder,
    PermissionFlagsBits,
} = require('discord.js');
const logger = require('../../utils/logger');
const ServerConfig = require('../../database/models/ServerConfig');
const { fullHealthCheck, getUptime, getMemoryUsage } = require('../../utils/healthCheck');
const { EMBED_COLORS } = require('../../config/constants');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('status')
        .setDescription('📊 Affiche l\'état du bot WorldMonitor'),

    async execute(interaction) {
        await interaction.deferReply({ ephemeral: true });

        // Health check
        const health = await fullHealthCheck(interaction.client);
        const mem = getMemoryUsage();
        const uptime = getUptime();

        // Config serveur
        const config = await ServerConfig.findOne({ guildId: interaction.guildId });

        // Récupérer les stats du pipeline et collecteurs (si disponibles via client)
        const pipeline = interaction.client.pipeline;
        const collectorManager = interaction.client.collectorManager;

        const pipelineStats = pipeline?.getStats?.() || null;
        const collectorStats = collectorManager?.getStats?.() || null;

        const statusEmoji = (ok) => ok ? '🟢' : '🔴';

        const embed = new EmbedBuilder()
            .setTitle('📊 WorldMonitor — État du système')
            .setColor(health.ok ? EMBED_COLORS.success : EMBED_COLORS.error)
            .addFields([
                {
                    name: '🔌 Connexions',
                    value: [
                        `${statusEmoji(health.discord.ok)} Discord : ${health.discord.ok ? 'Connecté' : 'Déconnecté'}`,
                        `${statusEmoji(health.mongodb.ok)} MongoDB : ${health.mongodb.ok ? 'Connecté' : 'Déconnecté'}`,
                        `${statusEmoji(health.deepl.ok)} DeepL : ${health.deepl.ok ? 'Actif' : 'KO'}`,
                    ].join('\n'),
                    inline: false,
                },
                {
                    name: '⏱️ Uptime & Mémoire',
                    value: [
                        `Uptime : **${uptime}**`,
                        `Mémoire : **${mem.heapUsed}/${mem.heapTotal} Mo**`,
                    ].join('\n'),
                    inline: true,
                },
                {
                    name: '⚙️ Configuration serveur',
                    value: config ? [
                        `Preset : **${config.preset}**`,
                        `Langue : **${config.language?.toUpperCase()}**`,
                        `Canaux : **${config.channels?.size || 0}**`,
                        `Catégories actives : **${config.activeCategories?.length || 0}**`,
                    ].join('\n') : '*Non configuré — lancez /setup*',
                    inline: true,
                },
            ])
            .setTimestamp()
            .setFooter({ text: 'WorldMonitor v3' });

        // Stats pipeline si disponibles
        if (pipelineStats) {
            embed.addFields([{
                name: '📰 Pipeline',
                value: [
                    `Reçus : **${pipelineStats.received}**`,
                    `Traités : **${pipelineStats.processed}**`,
                    `Doublons : **${pipelineStats.duplicates}**`,
                    `Publiés : **${pipelineStats.published}**`,
                    `Succès : **${pipelineStats.successRate}**`,
                ].join('\n'),
                inline: true,
            }]);
        }

        // Stats collecteurs si disponibles
        if (collectorStats) {
            embed.addFields([{
                name: '🔍 Collecteurs',
                value: [
                    `RSS actives : **${collectorStats.rss?.active || 0}/${collectorStats.rss?.total || 0}**`,
                    `Total collecté : **${collectorStats.totalCollected || 0}**`,
                    `RSS : **${collectorStats.rssCollected || 0}**`,
                    `USGS : **${collectorStats.usgsCollected || 0}**`,
                    `GDELT : **${collectorStats.gdeltCollected || 0}**`,
                ].join('\n'),
                inline: true,
            }]);
        }

        return interaction.editReply({ embeds: [embed] });
    },
};
