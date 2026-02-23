// src/processors/Summarizer.js
// Génère un résumé détaillé (7-8 phrases) d'un article
// Utilisé pour le bouton 📋 Résumé+ et le briefing quotidien

'use strict';

const logger = require('../utils/logger');

class Summarizer {
    /**
     * Génère un résumé de 7-8 phrases à partir du titre et de la description
     * @param {object} article - Article complet
     * @param {string} lang - Langue du résumé ('fr' | 'en')
     * @returns {string} Résumé formaté
     */
    summarize(article, lang = 'fr') {
        try {
            const title = article.title || '';
            const description = article.description || '';
            const sourceName = article.sourceName || 'Source inconnue';
            const publishedAt = article.publishedAt ? new Date(article.publishedAt) : new Date();
            const countries = article.countries || [];
            const category = article.category || 'general';
            const severity = article.severity || 'info';

            // Construire le résumé structuré
            const parts = [];

            if (lang === 'fr') {
                parts.push(this._buildFrSummary(title, description, sourceName, publishedAt, countries, category, severity));
            } else {
                parts.push(this._buildEnSummary(title, description, sourceName, publishedAt, countries, category, severity));
            }

            return parts.join('\n\n').trim();
        } catch (error) {
            logger.error('[Summarizer] Erreur :', error.message);
            return article.description || article.title || '';
        }
    }

    /**
     * Résumé en français (7-8 phrases)
     * @private
     */
    _buildFrSummary(title, description, source, date, countries, category, severity) {
        const dateStr = date.toLocaleDateString('fr-FR', {
            weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
            hour: '2-digit', minute: '2-digit',
        });

        const countryStr = countries.length > 0
            ? `Cette information concerne principalement : ${countries.join(', ')}.`
            : '';

        const catLabels = {
            conflicts: 'conflits géopolitiques', military: 'actualité militaire',
            nuclear: 'questions nucléaires', maritime: 'actualité maritime',
            disasters: 'catastrophes naturelles', economy: 'économie mondiale',
            health: 'santé et épidémiologie', environment: 'environnement et climat',
            tech_ai: 'intelligence artificielle', tech_hardware: 'hardware technologique',
            tech_cyber: 'cybersécurité', tech_general: 'actualité technologique',
            tech_gaming: 'jeux vidéo et esport', tech_crypto: 'cryptomonnaies et blockchain',
            general: 'actualité internationale',
        };

        const severityLabels = {
            critical: '⚠️ Cette information est d\'une importance CRITIQUE et requiert une attention immédiate.',
            high: '🔴 Cette information est d\'une importance élevée.',
            medium: '🟡 Cette information est de niveau d\'importance modéré.',
            low: '🟢 Cette information est de routine.',
            info: 'ℹ️ Cette information est à titre informatif.',
        };

        const cleanDescription = description
            .replace(/\s+/g, ' ')
            .trim();

        const sentences = [
            `📰 **Résumé détaillé** — *${dateStr}*`,
            '',
            `**Titre :** ${title}`,
            '',
            cleanDescription ? `**Développement :** ${cleanDescription}` : '',
            '',
            countryStr,
            `**Catégorie :** Cette actualité relève du domaine des ${catLabels[category] || 'actualités mondiales'}.`,
            `**Évaluation :** ${severityLabels[severity] || ''}`,
            `**Source :** Information rapportée par ${source}. La fiabilité de cette source est jugée de niveau ${this._reliabilityLabel(source)}.`,
            '',
            `*Pour plus d'informations, consultez l'article original via le lien fourni.*`,
        ].filter(s => s !== null && s !== undefined);

        return sentences.join('\n');
    }

    /**
     * Résumé en anglais (7-8 phrases)
     * @private
     */
    _buildEnSummary(title, description, source, date, countries, category, severity) {
        const dateStr = date.toLocaleDateString('en-US', {
            weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
            hour: '2-digit', minute: '2-digit',
        });

        const countryStr = countries.length > 0
            ? `This report primarily involves: ${countries.join(', ')}.`
            : '';

        const severityLabels = {
            critical: '⚠️ This is a CRITICAL situation requiring immediate attention.',
            high: '🔴 This is a high-importance development.',
            medium: '🟡 This is a moderate-importance development.',
            low: '🟢 This is a routine update.',
            info: 'ℹ️ This is for informational purposes.',
        };

        const cleanDescription = description.replace(/\s+/g, ' ').trim();

        const sentences = [
            `📰 **Detailed Summary** — *${dateStr}*`,
            '',
            `**Headline:** ${title}`,
            '',
            cleanDescription ? `**Details:** ${cleanDescription}` : '',
            '',
            countryStr,
            `**Assessment:** ${severityLabels[severity] || ''}`,
            `**Source:** Reported by ${source}.`,
            '',
            `*For more information, please consult the original article via the provided link.*`,
        ].filter(s => s !== null && s !== undefined);

        return sentences.join('\n');
    }

    /**
     * Label de fiabilité de source
     * @private
     */
    _reliabilityLabel(sourceName) {
        // Fiabilité par défaut basée sur le nom (simplifié)
        const high = ['BBC', 'Reuters', 'AP', 'AFP', 'USGS', 'WHO', 'UN News', 'IAEA', 'The Economist', 'NYT'];
        if (high.some(h => sourceName.includes(h))) return 'élevé (9-10/10)';
        return 'standard (7-8/10)';
    }

    /**
     * Génère un résumé court (2-3 lignes) pour le briefing quotidien
     * @param {object} article
     * @param {string} lang
     * @returns {string}
     */
    summarizeShort(article, lang = 'fr') {
        const title = article.title || '';
        const desc = (article.description || '').slice(0, 200);
        const source = article.sourceName || '';

        if (lang === 'fr') {
            return `**${title}**\n${desc}${desc.length === 200 ? '...' : ''}\n*Source : ${source}*`;
        }
        return `**${title}**\n${desc}${desc.length === 200 ? '...' : ''}\n*Source: ${source}*`;
    }
}

module.exports = Summarizer;
