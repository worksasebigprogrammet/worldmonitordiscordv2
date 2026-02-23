// src/discord/commands/test.js
// Commande /test — Force une collecte et publie un article de test

'use strict';

const {
    SlashCommandBuilder,
    EmbedBuilder,
    PermissionFlagsBits,
} = require('discord.js');
const { EMBED_COLORS } = require('../../config/constants');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('test')
        .setDescription('🧪 Teste le pipeline de publication')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
        .addStringOption(opt =>
            opt.setName('severite')
                .setDescription('Sévérité de l\'article de test')
                .setRequired(false)
                .addChoices(
                    { name: '🔴 Critique', value: 'critical' },
                    { name: '🟠 Élevé', value: 'high' },
                    { name: '🟡 Modéré', value: 'medium' },
                    { name: '🟢 Faible', value: 'low' },
                )
        )
        .addStringOption(opt =>
            opt.setName('categorie')
                .setDescription('Catégorie de l\'article de test')
                .setRequired(false)
                .addChoices(
                    { name: '🌍 Conflits', value: 'conflicts' },
                    { name: '☢️ Nucléaire', value: 'nuclear' },
                    { name: '⛈️ Catastrophes', value: 'disasters' },
                    { name: '💻 Cyber', value: 'tech_cyber' },
                )
        ),

    async execute(interaction) {
        await interaction.deferReply({ ephemeral: true });

        const severity = interaction.options.getString('severite') || 'medium';
        const category = interaction.options.getString('categorie') || 'conflicts';

        const pipeline = interaction.client.pipeline;
        if (!pipeline) {
            return interaction.editReply({ content: '❌ Pipeline non initialisé.' });
        }

        // Créer un article de test
        const testArticle = {
            title: `🧪 [TEST] Article de test WorldMonitor — Sévérité ${severity.toUpperCase()}`,
            description: `Ceci est un article de test généré par la commande /test. Il vérifie que le pipeline de publication fonctionne correctement. Catégorie : ${category}. Severité : ${severity}. Timestamp : ${new Date().toISOString()}`,
            url: 'https://example.com/test-article',
            sourceName: 'WorldMonitor Test',
            sourceReliability: 10,
            sourceLang: 'fr',
            category,
            severity,
            severityScore: severity === 'critical' ? 90 : severity === 'high' ? 70 : severity === 'medium' ? 50 : 20,
            countries: ['FR'],
            continent: 'europe',
            publishedAt: new Date(),
            collectedAt: new Date(),
        };

        try {
            await pipeline.process(testArticle);

            return interaction.editReply({
                embeds: [
                    new EmbedBuilder()
                        .setTitle('✅ Test réussi !')
                        .setDescription([
                            `**Article de test publié avec succès.**`,
                            '',
                            `Sévérité : **${severity.toUpperCase()}**`,
                            `Catégorie : **${category}**`,
                            `Timestamp : *${new Date().toLocaleString('fr-FR')}*`,
                            '',
                            `*Vérifiez le channel correspondant pour voir l'embed.*`,
                        ].join('\n'))
                        .setColor(EMBED_COLORS.success),
                ],
            });
        } catch (err) {
            return interaction.editReply({
                content: `❌ Erreur lors du test : ${err.message}`,
            });
        }
    },
};
