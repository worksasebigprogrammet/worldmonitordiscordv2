// src/processors/SeverityScorer.js
// Score de sévérité 0-100 basé sur les mots-clés, la catégorie et la source
// Convertit le score en niveau (critical/high/medium/low/info)

'use strict';

const { SEVERITY_THRESHOLDS, SEVERITY_LEVELS } = require('../config/constants');
const logger = require('../utils/logger');

// Mots-clés de sévérité avec leur poids
const SEVERITY_KEYWORDS = {
    // Sévérité extrême (+40 points)
    extreme: {
        weight: 40,
        keywords: [
            'nuclear', 'nucléaire', 'nuke', 'atomic bomb', 'bombe atomique',
            'genocide', 'génocide', 'mass killing', 'massacre', 'extermination',
            'world war', 'guerre mondiale', 'ww3', 'ww iii',
            'chemical weapon', 'arme chimique', 'biological weapon', 'arme biologique',
            'dirty bomb', 'radiation leak', 'meltdown', 'fukushima',
            'tsunami warning', 'mega earthquake', 'magnitude 8', 'magnitude 9',
            'pandemic', 'pandémie', 'outbreak global',
        ],
    },
    // Sévérité très haute (+30 points)
    critical: {
        weight: 30,
        keywords: [
            'attack', 'attaque', 'bombing', 'bombardement', 'airstrike', 'frappe aérienne',
            'missile strike', 'cruise missile', 'ballistic', 'balistique',
            'coup', 'coup d\'état', 'overthrow', 'revolution', 'insurrection',
            'invasion', 'occupation militaire', 'war declaration', 'déclaration de guerre',
            'assassination', 'assassinat', 'hostage', 'otage',
            'magnitude 7', 'earthquake', 'séisme', 'volcano eruption', 'éruption',
            'category 5', 'category 4', 'hurricane', 'typhoon',
            'cyberattack critical', 'infrastructure attack', 'grid attack',
        ],
    },
    // Sévérité haute (+20 points)
    high: {
        weight: 20,
        keywords: [
            'killed', 'tués', 'dead', 'morts', 'casualties', 'victimes', 'deaths',
            'explosion', 'bomb', 'bombe', 'blast', 'sabotage',
            'protest', 'manifestation', 'riot', 'émeute', 'unrest', 'troubles',
            'sanctions', 'embargo', 'blockade', 'blocus',
            'naval blockade', 'airspace closed', 'border closed', 'curfew', 'couvre-feu',
            'emergency', 'urgence', 'state of emergency', 'état d\'urgence',
            'oil spill', 'marée noire', 'wildfire', 'incendie', 'flood', 'inondation',
            'ransomware', 'data breach', 'cyber incident',
        ],
    },
    // Sévérité moyenne (+10 points)
    medium: {
        weight: 10,
        keywords: [
            'tension', 'conflict', 'conflit', 'clash', 'skirmish',
            'warning', 'alerte', 'alert', 'threat', 'menace',
            'election', 'élection', 'vote', 'referendum', 'referendum',
            'economic crisis', 'crise économique', 'recession', 'récession',
            'strike', 'grève', 'shutdown', 'shutdown',
            'earthquake', 'tremor', 'aftershock', 'réplique',
            'tropical storm', 'tropical depression',
        ],
    },
};

// Bonus de catégorie (certaines catégories ont une sévérité minimale)
const CATEGORY_BONUS = {
    nuclear: 40,
    conflicts: 20,
    military: 15,
    maritime: 10,
    disasters: 15,
    health: 10,
    economy: 5,
    environment: 5,
    tech_cyber: 10,
    general: 0,
    tech_ai: 0,
    tech_hardware: 0,
    tech_general: 0,
    tech_gaming: 0,
    tech_crypto: 0,
};

// Bonus de fiabilité de la source (source fiable = score plus crédible)
const RELIABILITY_BONUS = {
    10: 5,  // Sources ultra-fiables (BBC, Reuters, AP, USGS)
    9: 3,
    8: 2,
    7: 1,
    6: 0,
};

class SeverityScorer {
    /**
     * Calcule le score de sévérité d'un article
     * @param {object} article - Article catégorisé
     * @returns {object} Article avec severityScore et severity
     */
    score(article) {
        try {
            const text = `${article.title} ${article.description}`.toLowerCase();
            let score = 0;

            // ── Analyse des mots-clés ────────────────────────────────────────────
            for (const [level, config] of Object.entries(SEVERITY_KEYWORDS)) {
                let matched = false;
                for (const keyword of config.keywords) {
                    if (text.includes(keyword.toLowerCase())) {
                        score += config.weight;
                        matched = true;
                        break; // Un seul bonus par niveau
                    }
                }
            }

            // ── Bonus de catégorie ───────────────────────────────────────────────
            const catBonus = CATEGORY_BONUS[article.category] || 0;
            score += catBonus;

            // ── Bonus de fiabilité de source ─────────────────────────────────────
            const relBonus = RELIABILITY_BONUS[article.sourceReliability] || 0;
            score += relBonus;

            // ── Bonus pour présence de chiffres (victimes, magnitudes) ──────────
            const numbers = text.match(/\b\d+\s*(kill|dead|mort|victim|casualt)/gi);
            if (numbers && numbers.length > 0) {
                score += Math.min(15, numbers.length * 5);
            }

            // ── Bonus si séisme USGS déjà scoré ─────────────────────────────────
            if (article.severity && article.severityScore) {
                // Utiliser directement le score calculé par USGSCollector
                return {
                    ...article,
                    severityScore: article.severityScore,
                    severity: article.severity,
                };
            }

            // ── Clamp 0-100 ─────────────────────────────────────────────────────
            score = Math.min(100, Math.max(0, score));

            // ── Conversion en niveau ──────────────────────────────────────────────
            const severity = this._scoreToLevel(score);

            return {
                ...article,
                severityScore: score,
                severity,
            };

        } catch (error) {
            logger.error('[SeverityScorer] Erreur :', error.message);
            return {
                ...article,
                severityScore: 0,
                severity: 'info',
            };
        }
    }

    /**
     * Convertit un score numérique en niveau de sévérité
     * @param {number} score - 0-100
     * @returns {string}
     * @private
     */
    _scoreToLevel(score) {
        if (score >= SEVERITY_THRESHOLDS.critical) return SEVERITY_LEVELS.CRITICAL;
        if (score >= SEVERITY_THRESHOLDS.high) return SEVERITY_LEVELS.HIGH;
        if (score >= SEVERITY_THRESHOLDS.medium) return SEVERITY_LEVELS.MEDIUM;
        if (score >= SEVERITY_THRESHOLDS.low) return SEVERITY_LEVELS.LOW;
        return SEVERITY_LEVELS.INFO;
    }
}

module.exports = SeverityScorer;
