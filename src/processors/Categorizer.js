// src/processors/Categorizer.js
// Catégoriseur d'articles basé sur les mots-clés des catégories
// Surcharge la catégorie de la source avec une détection plus fine

'use strict';

const { detectCategory, CATEGORIES } = require('../config/categories');
const { detectCountries, getContinentForCountry } = require('../config/countries');
const logger = require('../utils/logger');

class Categorizer {
    /**
     * Enrichit un article avec sa catégorie, ses pays et son continent
     * @param {object} article - Article normalisé
     * @returns {object} Article enrichi
     */
    categorize(article) {
        try {
            const text = `${article.title} ${article.description}`;

            // ── Détection de catégorie ──────────────────────────────────────────
            // Si la source a déjà une catégorie spécifique (non 'general'), l'utiliser
            // Sinon, détecter via les mots-clés
            let category = article.category;

            if (!category || category === 'general') {
                category = detectCategory(text);
            } else {
                // Vérifier si les mots-clés d'une catégorie plus spécifique matchent mieux
                const detected = detectCategory(text);
                if (detected !== 'conflicts' && detected !== 'general') {
                    category = detected; // Préférer la détection automatique si plus précise
                }
            }

            // ── Détection des pays ──────────────────────────────────────────────
            const countries = detectCountries(text);

            // ── Détection du continent ──────────────────────────────────────────
            let continent = null;
            if (countries.length > 0) {
                // Prendre le continent du premier pays détecté
                continent = getContinentForCountry(countries[0]);
            }

            // Si plusieurs pays de différents continents → garder le plus mentionné
            if (countries.length > 1) {
                const continentCount = {};
                for (const code of countries) {
                    const c = getContinentForCountry(code);
                    if (c) continentCount[c] = (continentCount[c] || 0) + 1;
                }
                const dominant = Object.entries(continentCount)
                    .sort(([, a], [, b]) => b - a)[0];
                if (dominant) continent = dominant[0];
            }

            return {
                ...article,
                category,
                countries,
                continent,
            };

        } catch (error) {
            logger.error('[Categorizer] Erreur catégorisation :', error.message);
            return {
                ...article,
                category: article.category || 'general',
                countries: article.countries || [],
                continent: article.continent || null,
            };
        }
    }
}

module.exports = Categorizer;
