// src/discord/commands/export.js
// Commande /export — Exporte les actualités en CSV ou JSON

'use strict';

const {
    SlashCommandBuilder,
    AttachmentBuilder,
    EmbedBuilder,
    PermissionFlagsBits,
} = require('discord.js');
const StatsGenerator = require('../../generators/StatsGenerator');
const { EMBED_COLORS } = require('../../config/constants');

const statsGen = new StatsGenerator();

module.exports = {
    data: new SlashCommandBuilder()
        .setName('export')
        .setDescription('📤 Exporte les actualités collectées')
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
        .addStringOption(opt =>
            opt.setName('format')
                .setDescription('Format d\'export')
                .setRequired(true)
                .addChoices(
                    { name: '📊 CSV', value: 'csv' },
                    { name: '📋 JSON', value: 'json' },
                )
        )
        .addStringOption(opt =>
            opt.setName('periode')
                .setDescription('Période à exporter')
                .setRequired(false)
                .addChoices(
                    { name: '📅 Dernières 24h', value: 'day' },
                    { name: '🗓️ Dernière semaine', value: 'week' },
                    { name: '📆 Dernier mois', value: 'month' },
                )
        ),

    async execute(interaction) {
        await interaction.deferReply({ ephemeral: true });

        const format = interaction.options.getString('format');
        const period = interaction.options.getString('periode') || 'day';
        const guildId = interaction.guildId;

        const periodLabels = {
            day: '24 dernières heures',
            week: 'dernière semaine',
            month: 'dernier mois',
        };

        try {
            let fileContent, filename, mimeType;

            if (format === 'csv') {
                fileContent = await statsGen.generateCSV(guildId, period);
                filename = `worldmonitor-export-${period}-${Date.now()}.csv`;
                mimeType = 'text/csv';
            } else {
                const jsonData = await statsGen.generateJSON(guildId, period);
                fileContent = JSON.stringify(jsonData, null, 2);
                filename = `worldmonitor-export-${period}-${Date.now()}.json`;
                mimeType = 'application/json';
            }

            const buffer = Buffer.from(fileContent, 'utf8');
            const attachment = new AttachmentBuilder(buffer, { name: filename });

            const embed = new EmbedBuilder()
                .setTitle('📤 Export réussi')
                .setDescription(`Export **${format.toUpperCase()}** pour : **${periodLabels[period]}**`)
                .setColor(EMBED_COLORS.success)
                .setFooter({ text: `Demandé par ${interaction.user.tag}` })
                .setTimestamp();

            return interaction.editReply({ embeds: [embed], files: [attachment] });

        } catch (error) {
            return interaction.editReply({
                content: `❌ Erreur lors de l'export : ${error.message}`,
            });
        }
    },
};
