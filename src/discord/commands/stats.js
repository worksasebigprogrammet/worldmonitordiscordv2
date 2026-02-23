// src/discord/commands/stats.js
// Commande /stats — Statistiques d'activité du bot

'use strict';

const { SlashCommandBuilder, EmbedBuilder, AttachmentBuilder } = require('discord.js');
const StatsGenerator = require('../../generators/StatsGenerator');
const { EMBED_COLORS } = require('../../config/constants');

const statsGen = new StatsGenerator();

module.exports = {
    data: new SlashCommandBuilder()
        .setName('stats')
        .setDescription('📊 Statistiques d\'activité WorldMonitor')
        .addStringOption(opt =>
            opt.setName('periode')
                .setDescription('Période d\'analyse')
                .setRequired(false)
                .addChoices(
                    { name: '⏰ Dernière heure', value: 'hour' },
                    { name: '📅 Dernières 24h', value: 'day' },
                    { name: '🗓️ Dernière semaine', value: 'week' },
                )
        ),

    async execute(interaction) {
        await interaction.deferReply({ ephemeral: false });

        const guildId = interaction.guildId;
        const stats = await statsGen.generate(guildId);

        const embed = new EmbedBuilder()
            .setTitle('📊 Statistiques WorldMonitor')
            .setColor(EMBED_COLORS.info)
            .addFields([
                {
                    name: '📰 Articles collectés',
                    value: [
                        `Dernière heure : **${stats.period.lastHour}**`,
                        `Dernières 24h : **${stats.period.lastDay}**`,
                        `Dernière semaine : **${stats.period.lastWeek}**`,
                    ].join('\n'),
                    inline: true,
                },
                {
                    name: '⚠️ Alertes critiques (24h)',
                    value: `**${stats.criticalCount}** alertes critiques`,
                    inline: true,
                },
                {
                    name: '🌍 Top 5 pays (24h)',
                    value: stats.topCountries.length > 0
                        ? stats.topCountries.map(c => `${c.emoji} ${c.name} — **${c.count}** articles`).join('\n')
                        : '*Aucune donnée*',
                    inline: false,
                },
                {
                    name: '📂 Top 5 catégories (24h)',
                    value: stats.topCategories.length > 0
                        ? stats.topCategories.map(c => `${c.emoji} ${c.label} — **${c.count}** articles`).join('\n')
                        : '*Aucune donnée*',
                    inline: false,
                },
                {
                    name: '📡 Ce serveur',
                    value: [
                        `Total publié : **${stats.server.totalPublished}**`,
                        `Aujourd'hui : **${stats.server.publishedToday}**`,
                        `Preset : **${stats.server.preset || 'Non configuré'}**`,
                    ].join('\n'),
                    inline: true,
                },
            ])
            .setTimestamp(stats.generatedAt)
            .setFooter({ text: 'WorldMonitor · Stats globales' });

        // Distribution sévérité
        const { severityDist } = stats;
        const sevStr = [
            severityDist.critical ? `🔴 Critique : **${severityDist.critical}**` : null,
            severityDist.high ? `🟠 Élevé : **${severityDist.high}**` : null,
            severityDist.medium ? `🟡 Modéré : **${severityDist.medium}**` : null,
            severityDist.low ? `🟢 Faible : **${severityDist.low}**` : null,
            severityDist.info ? `⚪ Info : **${severityDist.info}**` : null,
        ].filter(Boolean).join('\n');

        if (sevStr) {
            embed.addFields([{
                name: '📊 Distribution sévérité (24h)',
                value: sevStr,
                inline: true,
            }]);
        }

        return interaction.editReply({ embeds: [embed] });
    },
};
