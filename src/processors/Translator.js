// src/processors/Translator.js
// Traducteur multi-provider : DeepL → LibreTranslate → pas de traduction
// Gère le quota DeepL Free (500k chars/mois)

'use strict';

const axios = require('axios');
const logger = require('../utils/logger');
const { deeplCharLimiter } = require('../utils/rateLimiter');

class Translator {
    constructor() {
        this.deeplKey = process.env.DEEPL_API_KEY;
        this.deeplBaseUrl = 'https://api-free.deepl.com/v2/translate';
        this.libreUrl = 'https://libretranslate.de/translate';
        this.totalTranslated = 0;
        this.deeplFailed = 0;
        this.libreFailed = 0;
    }

    /**
     * Traduit un texte dans la langue cible
     * @param {string} text - Texte à traduire
     * @param {string} targetLang - Langue cible ('FR', 'EN', 'ES', 'DE', 'AR')
     * @param {string} sourceLang - Langue source (auto-détectée si null)
     * @returns {Promise<string>} Texte traduit (ou original si échec)
     */
    async translate(text, targetLang, sourceLang = null) {
        if (!text || !text.trim()) return text;

        const upperTarget = targetLang.toUpperCase();
        const upperSource = sourceLang?.toUpperCase() || null;

        // Pas de traduction nécessaire si même langue
        if (upperSource && upperSource === upperTarget.slice(0, 2)) return text;

        // Vérifier le quota DeepL
        const charCount = text.length;
        if (!deeplCharLimiter.canTranslate(charCount)) {
            logger.warn('[Translator] Quota DeepL épuisé — traduction ignorée');
            return text;
        }

        // 1. Essayer DeepL
        if (this.deeplKey) {
            try {
                const translated = await this._translateWithDeepL(text, upperTarget, upperSource);
                if (translated) {
                    deeplCharLimiter.consume(charCount);
                    this.totalTranslated++;
                    return translated;
                }
            } catch (err) {
                this.deeplFailed++;
                logger.debug(`[Translator] DeepL KO : ${err.message} — test LibreTranslate`);
            }
        }

        // 2. Fallback LibreTranslate
        try {
            const translated = await this._translateWithLibre(text, upperTarget.toLowerCase(), upperSource?.toLowerCase() || 'auto');
            if (translated) {
                this.totalTranslated++;
                return translated;
            }
        } catch (err) {
            this.libreFailed++;
            logger.debug(`[Translator] LibreTranslate KO : ${err.message}`);
        }

        // 3. Retourner le texte original (pas de crash)
        return text;
    }

    /**
     * Traduit un article complet (titre + description)
     * @param {object} article
     * @param {string} targetLang - 'fr' | 'en' | 'es' | 'de' | 'ar'
     * @returns {Promise<{title: string, description: string}>}
     */
    async translateArticle(article, targetLang) {
        try {
            const sourceLang = article.sourceLang?.toUpperCase();
            const target = targetLang.toUpperCase() === 'FR' ? 'FR' :
                targetLang.toUpperCase() === 'EN' ? 'EN-US' :
                    targetLang.toUpperCase() === 'ES' ? 'ES' :
                        targetLang.toUpperCase() === 'DE' ? 'DE' :
                            targetLang.toUpperCase() === 'AR' ? 'AR' : 'FR';

            const [title, description] = await Promise.all([
                this.translate(article.title, target, sourceLang),
                article.description ? this.translate(article.description, target, sourceLang) : Promise.resolve(''),
            ]);

            return { title, description };
        } catch (err) {
            logger.error('[Translator] Erreur traduction article :', err.message);
            return { title: article.title, description: article.description };
        }
    }

    /**
     * Traduit avec l'API DeepL Free
     * @param {string} text
     * @param {string} targetLang
     * @param {string|null} sourceLang
     * @private
     */
    async _translateWithDeepL(text, targetLang, sourceLang) {
        const params = new URLSearchParams({
            text,
            target_lang: targetLang,
        });

        if (sourceLang && sourceLang !== 'AUTO') {
            params.append('source_lang', sourceLang.slice(0, 2));
        }

        const response = await axios.post(this.deeplBaseUrl, params.toString(), {
            headers: {
                'Authorization': `DeepL-Auth-Key ${this.deeplKey}`,
                'Content-Type': 'application/x-www-form-urlencoded',
            },
            timeout: 10000,
        });

        return response.data?.translations?.[0]?.text || null;
    }

    /**
     * Traduit avec LibreTranslate (fallback open source)
     * @param {string} text
     * @param {string} targetLang
     * @param {string} sourceLang
     * @private
     */
    async _translateWithLibre(text, targetLang, sourceLang) {
        const langMap = { 'en-us': 'en', 'en-gb': 'en' };
        const source = langMap[sourceLang] || sourceLang || 'auto';
        const target = langMap[targetLang] || targetLang;

        const response = await axios.post(this.libreUrl, {
            q: text,
            source,
            target,
            format: 'text',
        }, {
            timeout: 10000,
            headers: { 'Content-Type': 'application/json' },
        });

        return response.data?.translatedText || null;
    }

    /**
     * Statistiques du traducteur
     */
    getStats() {
        return {
            totalTranslated: this.totalTranslated,
            deeplFailed: this.deeplFailed,
            libreFailed: this.libreFailed,
            deeplCharsUsed: deeplCharLimiter.used,
            deeplCharsLimit: deeplCharLimiter.limit,
            deeplCharsRemaining: deeplCharLimiter.remaining(),
        };
    }
}

module.exports = Translator;
