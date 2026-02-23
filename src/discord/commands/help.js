// src/discord/commands/help.js
// Commande /help — Affiche l'aide et toutes les commandes disponibles

'use strict';

const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { EMBED_COLORS } = require('../../config/constants');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('help')
        .setDescription('❓ Affiche l\'aide et les commandes disponibles'),

    async execute(interaction) {
        const embed = new EmbedBuilder()
            .setTitle('🌍 WorldMonitor v3 — Aide')
            .setDescription('Bot de surveillance mondiale en temps réel. Voici toutes les commandes disponibles :')
            .setColor(EMBED_COLORS.info)
            .addFields([
                {
                    name: '⚙️ Configuration',
                    value: [
                        '`/setup [preset] [langue]` — Configure le bot sur ce serveur',
                        '`/filter categorie [cat] [on/off]` — Active/désactive une catégorie',
                        '`/filter severite [niveau]` — Définit la sévérité minimale',
                        '`/filter voir` — Affiche la configuration actuelle',
                    ].join('\n'),
                    inline: false,
                },
                {
                    name: '📰 News & Recherche',
                    value: [
                        '`/search [query]` — Recherche dans les actualités des 24h',
                        '`/export [format] [periode]` — Exporte les données (CSV/JSON)',
                        '`/favoris` — Voir vos articles favoris',
                    ].join('\n'),
                    inline: false,
                },
                {
                    name: '📊 Statistiques & Monitoring',
                    value: [
                        '`/stats [periode]` — Statistiques d\'activité',
                        '`/status` — État du bot et des connexions',
                        '`/carte` — Carte de tension mondiale',
                    ].join('\n'),
                    inline: false,
                },
                {
                    name: '🚨 Crises',
                    value: [
                        '`/crise creer [nom] [pays]` — Créer un suivi de crise',
                        '`/crise liste` — Voir les crises actives',
                        '`/crise cloturer [id]` — Clôturer une crise',
                    ].join('\n'),
                    inline: false,
                },
                {
                    name: '🔧 Admin',
                    value: [
                        '`/test [severite] [categorie]` — Tester le pipeline',
                        '`/refresh sources` — Réactiver les sources RSS désactivées',
                    ].join('\n'),
                    inline: false,
                },
                {
                    name: '🖱️ Boutons interactifs (sur les embeds)',
                    value: [
                        '⭐ **Favori** — Sauvegarder un article',
                        '🌐 **Traduire** — Traduire dans votre langue',
                        '📋 **Résumé+** — Résumé détaillé (7-8 phrases)',
                        '🔗 **Sources** — Voir toutes les sources de l\'info',
                    ].join('\n'),
                    inline: false,
                },
            ])
            .setFooter({ text: 'WorldMonitor v3 · Surveillance mondiale en temps réel' })
            .setTimestamp();

        return interaction.reply({ embeds: [embed], ephemeral: true });
    },
};
