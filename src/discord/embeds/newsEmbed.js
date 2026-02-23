// src/discord/embeds/newsEmbed.js
// Construit les embeds Discord pour les articles de news
// Fix natif : severityLabel corrige le bug [object Object]
// Boutons interactifs : ⭐ Favori | 🌐 Traduire | 📋 Résumé+ | 🔗 Sources

'use strict';

const {
    EmbedBuilder,
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle,
} = require('discord.js');

const { SEVERITY_LABELS, SEVERITY_COLORS, EMOJIS } = require('../../config/constants');
const { CATEGORIES } = require('../../config/categories');
const { getCountryInfo } = require('../../config/countries');

/**
 * Construit un embed Discord complet pour un article de news
 * @param {object} article - Article enrichi (MongoDB ou brut)
 * @param {string} lang - Langue de l'embed ('fr' | 'en')
 * @returns {{ embed: EmbedBuilder, components: ActionRowBuilder[] }}
 */
function buildNewsEmbed(article, lang = 'fr') {
    // ── Fix CRITIQUE : severityLabel ne doit JAMAIS être [object Object] ──────
    // SEVERITY_LABELS[severity] est un objet { fr, en } → extraire la bonne langue
    const severityObj = SEVERITY_LABELS[article.severity] || SEVERITY_LABELS.info;
    const severityLabel = (typeof severityObj === 'object')
        ? (lang === 'fr' ? severityObj.fr : severityObj.en)
        : (severityObj || article.severity || 'INFO');

    // ── Couleur de l'embed basée sur la sévérité ──────────────────────────────
    const color = SEVERITY_COLORS[article.severity] || SEVERITY_COLORS.info;

    // ── Emoji et label de catégorie ──────────────────────────────────────────
    const catInfo = CATEGORIES[article.category];
    const catEmoji = catInfo?.emoji || '📰';
    const catLabel = catInfo?.label?.[lang] || article.category || 'Actualité';

    // ── Pays et drapeaux ─────────────────────────────────────────────────────
    let countriesStr = '';
    if (article.countries && article.countries.length > 0) {
        const flags = article.countries.slice(0, 5).map(code => {
            const info = getCountryInfo(code);
            return info ? `${info.emoji} ${info.name}` : code;
        });
        countriesStr = flags.join(', ');
    }

    // ── Titre tronqué à 256 chars (limite Discord) ───────────────────────────
    const title = (article.title || 'Sans titre').slice(0, 256);

    // ── Description tronquée à 4096 chars ────────────────────────────────────
    const description = buildDescription(article, lang, severityLabel, countriesStr, catEmoji, catLabel);

    // ── Footer avec source et date ───────────────────────────────────────────
    const publishedAt = article.publishedAt ? new Date(article.publishedAt) : new Date();
    const footerText = `${article.sourceName || 'Source inconnue'} · Fiabilité ${article.sourceReliability || '?'}/10`;

    const embed = new EmbedBuilder()
        .setTitle(title)
        .setDescription(description)
        .setColor(color)
        .setFooter({ text: footerText })
        .setTimestamp(publishedAt);

    // ── URL de l'article ──────────────────────────────────────────────────────
    if (article.url && isValidUrl(article.url)) {
        embed.setURL(article.url);
    }

    // ── Image si disponible ───────────────────────────────────────────────────
    if (article.imageUrl && isValidUrl(article.imageUrl)) {
        embed.setThumbnail(article.imageUrl);
    }

    // ── Champ de score ────────────────────────────────────────────────────────
    if (article.severityScore !== undefined) {
        const scoreBar = generateScoreBar(article.severityScore);
        embed.addFields([
            {
                name: lang === 'fr' ? '📊 Score de sévérité' : '📊 Severity Score',
                value: `${scoreBar} **${article.severityScore}/100**`,
                inline: true,
            },
        ]);
    }

    // ── Doublons si > 1 ───────────────────────────────────────────────────────
    if (article.duplicateCount > 1) {
        embed.addFields([
            {
                name: lang === 'fr' ? '🔄 Sources' : '🔄 Sources',
                value: `${article.duplicateCount} sources rapportent cet événement`,
                inline: true,
            },
        ]);
    }

    // ── Boutons interactifs ───────────────────────────────────────────────────
    const articleId = article.articleId || article._id?.toString() || 'unknown';
    const components = buildButtons(articleId, lang);

    return { embed, components };
}

/**
 * Construit la description de l'embed
 * @private
 */
function buildDescription(article, lang, severityLabel, countriesStr, catEmoji, catLabel) {
    const lines = [];

    // Badge de sévérité
    lines.push(`**${severityLabel}** · ${catEmoji} ${catLabel}`);

    // Description si disponible
    if (article.description) {
        lines.push('');
        lines.push(article.description.slice(0, 500));
    }

    // Pays concernés
    if (countriesStr) {
        lines.push('');
        lines.push(`${lang === 'fr' ? '🗺️ **Zones :**' : '🗺️ **Areas:**'} ${countriesStr}`);
    }

    return lines.join('\n').slice(0, 4096);
}

/**
 * Génère les 4 boutons interactifs pour chaque news
 * @param {string} articleId
 * @param {string} lang
 * @returns {ActionRowBuilder[]}
 */
function buildButtons(articleId, lang = 'fr') {
    const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
            .setCustomId(`news_fav_${articleId}`)
            .setLabel(lang === 'fr' ? 'Favori' : 'Favorite')
            .setEmoji('⭐')
            .setStyle(ButtonStyle.Secondary),

        new ButtonBuilder()
            .setCustomId(`news_translate_${articleId}`)
            .setLabel(lang === 'fr' ? 'Traduire' : 'Translate')
            .setEmoji('🌐')
            .setStyle(ButtonStyle.Secondary),

        new ButtonBuilder()
            .setCustomId(`news_summary_${articleId}`)
            .setLabel(lang === 'fr' ? 'Résumé+' : 'Summary+')
            .setEmoji('📋')
            .setStyle(ButtonStyle.Secondary),

        new ButtonBuilder()
            .setCustomId(`news_sources_${articleId}`)
            .setLabel('Sources')
            .setEmoji('🔗')
            .setStyle(ButtonStyle.Secondary),
    );

    return [row];
}

/**
 * Construit un embed de rupture d'actualité (breaking news)
 * Plus grand, plus coloré
 * @param {object} article
 * @param {string} lang
 * @returns {{ embed: EmbedBuilder, components: ActionRowBuilder[] }}
 */
function buildBreakingEmbed(article, lang = 'fr') {
    const { embed, components } = buildNewsEmbed(article, lang);

    // Modifier pour breaking news
    const title = `🚨 ${lang === 'fr' ? 'ALERTE' : 'BREAKING'} : ${article.title.slice(0, 200)}`;
    embed.setTitle(title.slice(0, 256));

    return { embed, components };
}

/**
 * Construit l'embed d'index de tension
 * @param {object} indexData - { global, continents, articles, lastUpdated }
 * @param {string} lang
 * @returns {EmbedBuilder}
 */
function buildIndexEmbed(indexData, lang = 'fr') {
    const IndexCalculator = require('../../processors/IndexCalculator');
    const { global: globalScore, continents, articles, lastUpdated } = indexData;
    const { label, color, emoji } = IndexCalculator.getIndexLabel(globalScore);
    const bar = IndexCalculator.generateBar(globalScore);

    const embed = new EmbedBuilder()
        .setTitle(lang === 'fr' ? '📊 Index de tension mondiale' : '📊 Global Tension Index')
        .setColor(color)
        .setDescription(`**${emoji} ${globalScore}/100** — ${label}\n\`${bar}\``)
        .setTimestamp(lastUpdated || new Date());

    // Continuents
    if (continents) {
        const continentLabels = {
            europe: '🇪🇺 Europe',
            'moyen-orient': '🌍 Moyen-Orient',
            asie: '🌏 Asie',
            afrique: '🌍 Afrique',
            ameriques: '🌎 Amériques',
            oceanie: '🌊 Océanie',
        };

        const fields = Object.entries(continents).map(([c, score]) => {
            const { emoji: cEmoji } = IndexCalculator.getIndexLabel(score);
            const bar = IndexCalculator.generateBar(score, 10);
            return {
                name: continentLabels[c] || c,
                value: `${cEmoji} ${score}/100\n\`${bar}\``,
                inline: true,
            };
        });

        // Discord max 25 champs, ajouter par groupes de 3 pour l'alignement
        embed.addFields(fields);
    }

    embed.setFooter({ text: `${articles || 0} articles analysés (24h)` });

    return embed;
}

/**
 * Génère une barre de progression pour le score
 * @param {number} score - 0-100
 * @returns {string}
 */
function generateScoreBar(score, length = 10) {
    const filled = Math.round((score / 100) * length);
    const empty = length - filled;
    return `[${'█'.repeat(filled)}${'░'.repeat(empty)}]`;
}

/**
 * Vérifie si une URL est valide
 * @param {string} url
 * @returns {boolean}
 */
function isValidUrl(url) {
    if (!url || typeof url !== 'string') return false;
    try {
        const u = new URL(url);
        return ['http:', 'https:'].includes(u.protocol);
    } catch {
        return false;
    }
}

module.exports = {
    buildNewsEmbed,
    buildBreakingEmbed,
    buildIndexEmbed,
    buildButtons,
    generateScoreBar,
    isValidUrl,
};
