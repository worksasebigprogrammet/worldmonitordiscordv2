// src/config/constants.js
// Constantes globales du bot WorldMonitor v3
// Toutes les valeurs modifiables ici sans toucher au reste du code

'use strict';

// ─── Niveaux de sévérité ──────────────────────────────────────────────────────
const SEVERITY_LEVELS = {
    CRITICAL: 'critical',
    HIGH: 'high',
    MEDIUM: 'medium',
    LOW: 'low',
    INFO: 'info',
};

// Labels bilingues FR/EN pour chaque niveau
const SEVERITY_LABELS = {
    critical: { fr: '🔴 CRITIQUE', en: '🔴 CRITICAL' },
    high: { fr: '🟠 ÉLEVÉ', en: '🟠 HIGH' },
    medium: { fr: '🟡 MOYEN', en: '🟡 MEDIUM' },
    low: { fr: '🟢 FAIBLE', en: '🟢 LOW' },
    info: { fr: '⚪ INFO', en: '⚪ INFO' },
};

// Couleurs Discord par sévérité
const SEVERITY_COLORS = {
    critical: 0xFF0000,
    high: 0xFF8C00,
    medium: 0xFFD700,
    low: 0x00C853,
    info: 0x9E9E9E,
};

// ─── Seuils de sévérité ──────────────────────────────────────────────────────
const SEVERITY_THRESHOLDS = {
    critical: 80,
    high: 60,
    medium: 40,
    low: 20,
};

// ─── Rate limiting ──────────────────────────────────────────────────────────
const RATE_LIMITS = {
    DISCORD_MESSAGES_PER_MINUTE: 30,
    DEEPL_CHARS_PER_MONTH: 500000,   // Free tier
    NEWSAPI_REQUESTS_PER_DAY: 100,
};

// ─── Intervalles de collecte (ms) ───────────────────────────────────────────
const INTERVALS = {
    RSS_POLLING: 60 * 1000,           // 60 secondes
    GOOGLE_NEWS: 2 * 60 * 1000,      // 2 minutes
    USGS: 3 * 60 * 1000,             // 3 minutes
    GDELT: 2 * 60 * 1000,            // 2 minutes
    INDEX_UPDATE: 10 * 60 * 1000,    // 10 minutes
    MAP_GENERATION: 60 * 60 * 1000,  // 1 heure
    BRIEFING: 6 * 60 * 60 * 1000,    // 6 heures
    HEALTH_CHECK: 5 * 60 * 1000,     // 5 minutes
    NEWS_TTL: 24 * 60 * 60 * 1000,   // 24 heures
};

// ─── Collecte staggerée ─────────────────────────────────────────────────────
const STAGGER = {
    RSS_GROUP_SIZE: 5,        // 5 flux par groupe
    RSS_GROUP_DELAY: 10000,   // 10s entre groupes
};

// ─── Dédoublonnage ──────────────────────────────────────────────────────────
const DEDUP = {
    SIMILARITY_THRESHOLD: 0.7,  // Levenshtein > 0.7 = doublon
    TITLE_MAX_LENGTH: 200,
};

// ─── Pagination ──────────────────────────────────────────────────────────────
const PAGINATION = {
    NEWS_PER_PAGE: 5,
    FAVORITES_PER_PAGE: 5,
    SEARCH_RESULTS_PER_PAGE: 5,
};

// ─── Embed limits ────────────────────────────────────────────────────────────
const EMBED_LIMITS = {
    TITLE: 256,
    DESCRIPTION: 4096,
    FIELD_NAME: 256,
    FIELD_VALUE: 1024,
    FOOTER: 2048,
    TOTAL: 6000,
};

// ─── Continents ──────────────────────────────────────────────────────────────
const CONTINENTS = {
    EUROPE: 'europe',
    MIDDLE_EAST: 'moyen-orient',
    ASIA: 'asie',
    AFRICA: 'afrique',
    AMERICAS: 'ameriques',
    OCEANIA: 'oceanie',
};

// Emojis de continents
const CONTINENT_EMOJIS = {
    europe: '🇪🇺',
    'moyen-orient': '🌍',
    asie: '🌏',
    afrique: '🌍',
    ameriques: '🌎',
    oceanie: '🌊',
};

// ─── Presets disponibles ─────────────────────────────────────────────────────
const PRESET_NAMES = ['beginner', 'medium', 'experienced', 'expert'];

// ─── Langues supportées ─────────────────────────────────────────────────────
const SUPPORTED_LANGUAGES = {
    FR: 'fr',
    EN: 'en',
    ES: 'es',
    DE: 'de',
    AR: 'ar',
};

// ─── Emojis ──────────────────────────────────────────────────────────────────
const EMOJIS = {
    BREAKING: '🚨',
    GLOBE: '🌍',
    NUCLEAR: '☢️',
    MARITIME: '🌊',
    DISASTER: '🌋',
    ECONOMY: '💰',
    HEALTH: '🏥',
    MILITARY: '⚔️',
    CYBER: '🔒',
    AI: '🤖',
    CLOCK: '🕐',
    CHECK: '✅',
    ERROR: '❌',
    WARNING: '⚠️',
    STAR: '⭐',
    TRANSLATE: '🌐',
    SUMMARY: '📋',
    SOURCES: '🔗',
    STATS: '📊',
    EXPORT: '📤',
    FILTER: '🔍',
    SHIELD: '🛡️',
    MAP: '🗺️',
    BRIEFING: '📰',
};

// ─── Couleurs embed ──────────────────────────────────────────────────────────
const COLORS = {
    PRIMARY: 0x2F3136,
    SUCCESS: 0x57F287,
    ERROR: 0xED4245,
    WARNING: 0xFEE75C,
    INFO: 0x5865F2,
    NUCLEAR: 0xFF6B00,
    MARITIME: 0x0099FF,
};

module.exports = {
    SEVERITY_LEVELS,
    SEVERITY_LABELS,
    SEVERITY_COLORS,
    SEVERITY_THRESHOLDS,
    RATE_LIMITS,
    INTERVALS,
    STAGGER,
    DEDUP,
    PAGINATION,
    EMBED_LIMITS,
    CONTINENTS,
    CONTINENT_EMOJIS,
    PRESET_NAMES,
    SUPPORTED_LANGUAGES,
    EMOJIS,
    COLORS,
};
