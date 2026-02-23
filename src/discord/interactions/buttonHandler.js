// src/discord/interactions/buttonHandler.js
// Gestion des boutons interactifs sur les embeds de news
// ⭐ Favori | 🌐 Traduire | 📋 Résumé+ | 🔗 Sources

'use strict';

const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const logger = require('../../utils/logger');
const NewsArticle = require('../../database/models/NewsArticle');
const UserFavorite = require('../../database/models/UserFavorite');
const Translator = require('../../processors/Translator');
const Summarizer = require('../../processors/Summarizer');
const ServerConfig = require('../../database/models/ServerConfig');

const translator = new Translator();
const summarizer = new Summarizer();

/**
 * Dispatche un clic sur un bouton lié à une news
 * @param {ButtonInteraction} interaction
 */
async function handleNewsButton(interaction) {
    const { customId, user, guildId } = interaction;

    // Extraire l'action et l'articleId depuis le customId
    // Format : news_{action}_{articleId}
    const parts = customId.split('_');
    if (parts.length < 3 || parts[0] !== 'news') {
        return interaction.reply({ content: '❌ Action inconnue.', ephemeral: true });
    }

    const action = parts[1];
    const articleId = parts.slice(2).join('_');

    // Defer silencieux pour toutes les actions (répondre sous 3s)
    await interaction.deferReply({ ephemeral: true });

    // Récupérer l'article depuis MongoDB
    const article = await NewsArticle.findOne({ articleId }).lean();

    switch (action) {
        case 'fav':
            return handleFavorite(interaction, article, user, guildId);
        case 'translate':
            return handleTranslate(interaction, article, guildId);
        case 'summary':
            return handleSummary(interaction, article, guildId);
        case 'sources':
            return handleSources(interaction, article);
        default:
            return interaction.editReply({ content: '❌ Action non reconnue.' });
    }
}

// ─── Favori ───────────────────────────────────────────────────────────────────

async function handleFavorite(interaction, article, user, guildId) {
    if (!article) {
        return interaction.editReply({ content: '❌ Article introuvable (expiré ?).' });
    }

    try {
        // Vérifier si déjà en favori
        const existing = await UserFavorite.findOne({
            userId: user.id,
            guildId,
            articleId: article.articleId,
        });

        if (existing) {
            // Retirer des favoris
            await UserFavorite.deleteOne({ _id: existing._id });
            return interaction.editReply({
                content: '✅ Article retiré de vos favoris.',
            });
        }

        // Ajouter aux favoris
        await UserFavorite.create({
            userId: user.id,
            guildId,
            articleId: article.articleId,
            title: article.title,
            url: article.url,
            sourceName: article.sourceName,
            category: article.category,
            severity: article.severity,
            countries: article.countries,
            publishedAt: article.publishedAt,
        });

        return interaction.editReply({
            content: `⭐ **Article sauvegardé dans vos favoris !**\n> ${article.title.slice(0, 100)}`,
        });

    } catch (err) {
        if (err.code === 11000) {
            return interaction.editReply({ content: '⭐ Déjà dans vos favoris.' });
        }
        logger.error('[ButtonHandler] Erreur favori :', err.message);
        return interaction.editReply({ content: '❌ Erreur lors de la sauvegarde.' });
    }
}

// ─── Traduction ───────────────────────────────────────────────────────────────

async function handleTranslate(interaction, article, guildId) {
    if (!article) {
        return interaction.editReply({ content: '❌ Article introuvable (expiré ?).' });
    }

    // Récupérer la langue du serveur
    const config = await ServerConfig.findOne({ guildId });
    const targetLang = config?.language || 'fr';

    // Si l'article est déjà dans la langue cible
    const sourceLang = article.sourceLang?.toLowerCase();
    if (sourceLang === targetLang) {
        return interaction.editReply({
            content: `ℹ️ Cet article est déjà en **${targetLang.toUpperCase()}**.`,
        });
    }

    // Vérifier si traduction déjà disponible
    const existingTranslation = article.translations?.[targetLang];
    if (existingTranslation?.title) {
        const embed = new EmbedBuilder()
            .setTitle(`🌐 Traduction (${targetLang.toUpperCase()})`)
            .setDescription(`**${existingTranslation.title}**\n\n${existingTranslation.description || ''}`)
            .setColor(0x5865F2)
            .setFooter({ text: `Traduit de ${sourceLang?.toUpperCase() || 'AUTO'} vers ${targetLang.toUpperCase()} · ${article.sourceName}` });

        return interaction.editReply({ embeds: [embed] });
    }

    // Effectuer la traduction
    try {
        const translated = await translator.translateArticle(article, targetLang);

        const embed = new EmbedBuilder()
            .setTitle(`🌐 Traduction (${targetLang.toUpperCase()})`)
            .setDescription(`**${translated.title}**\n\n${translated.description || ''}`)
            .setColor(0x5865F2)
            .setURL(article.url || null)
            .setFooter({ text: `Traduit de ${sourceLang?.toUpperCase() || 'AUTO'} vers ${targetLang.toUpperCase()} · ${article.sourceName}` });

        // Sauvegarder la traduction pour la prochaine fois
        await NewsArticle.updateOne(
            { articleId: article.articleId },
            { $set: { [`translations.${targetLang}`]: translated } }
        );

        return interaction.editReply({ embeds: [embed] });

    } catch (err) {
        logger.error('[ButtonHandler] Erreur traduction :', err.message);
        return interaction.editReply({ content: '❌ Erreur lors de la traduction. Réessayez plus tard.' });
    }
}

// ─── Résumé+ ──────────────────────────────────────────────────────────────────

async function handleSummary(interaction, article, guildId) {
    if (!article) {
        return interaction.editReply({ content: '❌ Article introuvable (expiré ?).' });
    }

    const config = await ServerConfig.findOne({ guildId });
    const lang = config?.language || 'fr';

    // Générer le résumé détaillé
    const summaryText = summarizer.summarize(article, lang);

    const embed = new EmbedBuilder()
        .setTitle(lang === 'fr' ? `📋 Résumé détaillé` : `📋 Detailed Summary`)
        .setDescription(summaryText.slice(0, 4096))
        .setColor(0x7289DA)
        .setURL(article.url || null)
        .setFooter({ text: article.sourceName || 'WorldMonitor' })
        .setTimestamp(article.publishedAt ? new Date(article.publishedAt) : new Date());

    return interaction.editReply({ embeds: [embed] });
}

// ─── Sources ──────────────────────────────────────────────────────────────────

async function handleSources(interaction, article) {
    if (!article) {
        return interaction.editReply({ content: '❌ Article introuvable (expiré ?).' });
    }

    const lines = [
        `**Source principale :** ${article.sourceName} *(fiabilité : ${article.sourceReliability}/10)*`,
        `**URL :** ${article.url || 'Non disponible'}`,
        '',
    ];

    if (article.duplicateSources && article.duplicateSources.length > 0) {
        lines.push(`**Autres sources ayant rapporté cet événement :**`);
        for (const src of article.duplicateSources.slice(0, 10)) {
            lines.push(`• ${src}`);
        }
        lines.push(`\n*Total : ${article.duplicateCount || 1} source(s)*`);
    } else {
        lines.push(`*Aucune autre source n'a rapporté cet événement pour l'instant.*`);
    }

    const embed = new EmbedBuilder()
        .setTitle('🔗 Sources de l\'article')
        .setDescription(lines.join('\n').slice(0, 4096))
        .setColor(0x57F287);

    return interaction.editReply({ embeds: [embed] });
}

module.exports = { handleNewsButton };
