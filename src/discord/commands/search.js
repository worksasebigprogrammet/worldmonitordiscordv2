// src/discord/commands/search.js
// Commande /search — Recherche dans les articles des dernières 24h

'use strict';

const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const NewsArticle = require('../../database/models/NewsArticle');
const { EMBED_COLORS } = require('../../config/constants');
const { CATEGORIES } = require('../../config/categories');
const { buildNewsEmbed } = require('../embeds/newsEmbed');
const ServerConfig = require('../../database/models/ServerConfig');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('search')
        .setDescription('🔍 Recherche dans les actualités récentes')
        .addStringOption(opt =>
            opt.setName('query')
                .setDescription('Mot-clé à rechercher')
                .setRequired(true)
                .setMinLength(2)
                .setMaxLength(100)
        )
        .addStringOption(opt =>
            opt.setName('categorie')
                .setDescription('Filtrer par catégorie')
                .setRequired(false)
                .addChoices(
                    { name: '🌍 Conflits', value: 'conflicts' },
                    { name: '⚔️ Militaire', value: 'military' },
                    { name: '☢️ Nucléaire', value: 'nuclear' },
                    { name: '⛈️ Catastrophes', value: 'disasters' },
                    { name: '📈 Économie', value: 'economy' },
                    { name: '💻 Cyber', value: 'tech_cyber' },
                    { name: '🤖 IA', value: 'tech_ai' },
                    { name: '🌿 Environnement', value: 'environment' },
                    { name: '🏥 Santé', value: 'health' },
                )
        )
        .addStringOption(opt =>
            opt.setName('severite')
                .setDescription('Sévérité minimale')
                .setRequired(false)
                .addChoices(
                    { name: '🔴 Critique', value: 'critical' },
                    { name: '🟠 Élevé', value: 'high' },
                    { name: '🟡 Modéré', value: 'medium' },
                    { name: '🟢 Faible', value: 'low' },
                )
        )
        .addIntegerOption(opt =>
            opt.setName('resultats')
                .setDescription('Nombre de résultats (1-10, défaut: 5)')
                .setRequired(false)
                .setMinValue(1)
                .setMaxValue(10)
        ),

    async execute(interaction) {
        await interaction.deferReply({ ephemeral: false });

        const query = interaction.options.getString('query');
        const category = interaction.options.getString('categorie');
        const minSeverity = interaction.options.getString('severite');
        const limit = interaction.options.getInteger('resultats') || 5;

        const config = await ServerConfig.findOne({ guildId: interaction.guildId });
        const lang = config?.language || 'fr';

        // Construire la requête MongoDB
        const since = new Date(Date.now() - 24 * 60 * 60 * 1000);
        const filter = {
            collectedAt: { $gte: since },
            $text: { $search: query },
        };

        if (category) filter.category = category;
        if (minSeverity) {
            const severityOrder = ['info', 'low', 'medium', 'high', 'critical'];
            const minIdx = severityOrder.indexOf(minSeverity);
            filter.severity = { $in: severityOrder.slice(minIdx) };
        }

        const articles = await NewsArticle.find(filter, { score: { $meta: 'textScore' } })
            .sort({ score: { $meta: 'textScore' }, publishedAt: -1 })
            .limit(limit)
            .lean();

        if (articles.length === 0) {
            return interaction.editReply({
                embeds: [
                    new EmbedBuilder()
                        .setTitle('🔍 Aucun résultat')
                        .setDescription(`Aucun article trouvé pour **"${query}"** dans les dernières 24h.`)
                        .setColor(EMBED_COLORS.info),
                ],
            });
        }

        // Afficher les résultats
        const embeds = [
            new EmbedBuilder()
                .setTitle(`🔍 Résultats pour "${query}"`)
                .setDescription(`**${articles.length}** article(s) trouvé(s)`)
                .setColor(EMBED_COLORS.info),
        ];

        for (const article of articles.slice(0, 3)) {
            const { embed } = buildNewsEmbed(article, lang);
            embeds.push(embed);
        }

        return interaction.editReply({ embeds });
    },
};
