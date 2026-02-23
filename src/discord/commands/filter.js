// src/discord/commands/filter.js
// Commande /filter — Configure les filtres de catégories et sévérité par serveur

'use strict';

const {
    SlashCommandBuilder,
    EmbedBuilder,
    PermissionFlagsBits,
} = require('discord.js');
const ServerConfig = require('../../database/models/ServerConfig');
const { EMBED_COLORS } = require('../../config/constants');
const { CATEGORIES } = require('../../config/categories');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('filter')
        .setDescription('🎛️ Configure les filtres de news')
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
        .addSubcommand(sub =>
            sub.setName('categorie')
                .setDescription('Activer/désactiver une catégorie')
                .addStringOption(opt =>
                    opt.setName('categorie')
                        .setDescription('Catégorie à modifier')
                        .setRequired(true)
                        .addChoices(
                            { name: '🌍 Conflits', value: 'conflicts' },
                            { name: '⚔️ Militaire', value: 'military' },
                            { name: '☢️ Nucléaire', value: 'nuclear' },
                            { name: '🚢 Maritime', value: 'maritime' },
                            { name: '⛈️ Catastrophes', value: 'disasters' },
                            { name: '📈 Économie', value: 'economy' },
                            { name: '🏥 Santé', value: 'health' },
                            { name: '🌿 Environnement', value: 'environment' },
                        )
                )
                .addBooleanOption(opt =>
                    opt.setName('actif')
                        .setDescription('Activer ou désactiver')
                        .setRequired(true)
                )
        )
        .addSubcommand(sub =>
            sub.setName('severite')
                .setDescription('Définir la sévérité minimale à publier')
                .addStringOption(opt =>
                    opt.setName('niveau')
                        .setDescription('Niveau minimum')
                        .setRequired(true)
                        .addChoices(
                            { name: '⚪ Info (tout recevoir)', value: 'info' },
                            { name: '🟢 Faible et +', value: 'low' },
                            { name: '🟡 Modéré et +', value: 'medium' },
                            { name: '🟠 Élevé et +', value: 'high' },
                            { name: '🔴 Critique uniquement', value: 'critical' },
                        )
                )
        )
        .addSubcommand(sub =>
            sub.setName('voir')
                .setDescription('Voir la configuration actuelle des filtres')
        ),

    async execute(interaction) {
        await interaction.deferReply({ ephemeral: true });

        const subcommand = interaction.options.getSubcommand();
        const guildId = interaction.guildId;

        let config = await ServerConfig.findOne({ guildId });
        if (!config) {
            return interaction.editReply({
                content: '❌ Serveur non configuré. Lancez **/setup** d\'abord.',
            });
        }

        switch (subcommand) {
            case 'categorie': {
                const categorie = interaction.options.getString('categorie');
                const actif = interaction.options.getBoolean('actif');

                if (actif) {
                    if (!config.activeCategories.includes(categorie)) {
                        config.activeCategories.push(categorie);
                    }
                } else {
                    config.activeCategories = config.activeCategories.filter(c => c !== categorie);
                }

                await config.save();

                const catInfo = CATEGORIES[categorie];
                return interaction.editReply({
                    content: `✅ Catégorie **${catInfo?.emoji || ''} ${catInfo?.label?.fr || categorie}** ${actif ? 'activée' : 'désactivée'}.`,
                });
            }

            case 'severite': {
                const niveau = interaction.options.getString('niveau');
                config.settings.minSeverityToPost = niveau;
                await config.save();

                const labels = {
                    info: '⚪ Info (tout)',
                    low: '🟢 Faible et +',
                    medium: '🟡 Modéré et +',
                    high: '🟠 Élevé et +',
                    critical: '🔴 Critique uniquement',
                };

                return interaction.editReply({
                    content: `✅ Sévérité minimale définie à **${labels[niveau] || niveau}**.`,
                });
            }

            case 'voir': {
                const catList = config.activeCategories.map(c => {
                    const info = CATEGORIES[c];
                    return `${info?.emoji || '📰'} ${info?.label?.fr || c}`;
                }).join('\n') || '*Aucune*';

                const embed = new EmbedBuilder()
                    .setTitle('🎛️ Configuration des filtres')
                    .setColor(EMBED_COLORS.info)
                    .addFields([
                        {
                            name: '📂 Catégories actives',
                            value: catList,
                            inline: true,
                        },
                        {
                            name: '⚠️ Sévérité minimale',
                            value: config.settings?.minSeverityToPost || 'low',
                            inline: true,
                        },
                        {
                            name: '🌐 Langue',
                            value: config.language?.toUpperCase() || 'FR',
                            inline: true,
                        },
                    ]);

                return interaction.editReply({ embeds: [embed] });
            }
        }
    },
};
