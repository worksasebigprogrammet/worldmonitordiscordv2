// src/config/presets.js
// Presets de configuration Discord pour WorldMonitor v3
// Définit la structure complète des catégories, channels et rôles par preset

'use strict';

// ─── Définition complète des presets ─────────────────────────────────────────
const PRESETS = {

    // ══════════════════════════════════════════════════════════════════════════
    // 🟢 DÉBUTANT — Structure minimale
    // ══════════════════════════════════════════════════════════════════════════
    beginner: {
        name: 'beginner',
        label: { fr: 'Débutant', en: 'Beginner' },
        description: { fr: 'Structure légère : breaking news + index global', en: 'Lightweight: breaking news + global index' },
        emoji: '🟢',
        categories: [
            {
                name: '🌍 WorldMonitor',
                channels: [
                    { name: 'breaking-news', topic: '🚨 Alertes mondiales critiques en temps réel' },
                    { name: 'index-global', topic: '📊 Index de tension mondiale — mis à jour toutes les 10min' },
                ],
            },
            {
                name: '⚙️ Configuration',
                channels: [
                    { name: 'panel', topic: '🎛️ Tableau de bord WorldMonitor' },
                    { name: 'alert-config', topic: '🔔 Configuration des alertes' },
                    { name: 'bot-logs', topic: '📋 Logs internes du bot' },
                    { name: 'bot-status', topic: '💚 Statut et santé du bot' },
                ],
            },
        ],
        roles: [
            { name: 'Alerte-Critique', color: 0xFF0000, hoist: true, mentionable: true },
            { name: 'WorldMonitor', color: 0x5865F2, hoist: false, mentionable: false },
        ],
        activeContinent: [],
        activeCategories: ['conflicts', 'military', 'disasters'],
    },

    // ══════════════════════════════════════════════════════════════════════════
    // 🔵 MOYEN — Structure continentale
    // ══════════════════════════════════════════════════════════════════════════
    medium: {
        name: 'medium',
        label: { fr: 'Moyen', en: 'Medium' },
        description: { fr: 'Structure continentale avec canaux spéciaux', en: 'Continental structure with special channels' },
        emoji: '🔵',
        categories: [
            {
                name: '🌍 WorldMonitor',
                channels: [
                    { name: 'breaking-news', topic: '🚨 Alertes mondiales critiques en temps réel' },
                    { name: 'index-global', topic: '📊 Index de tension mondiale' },
                    { name: 'daily-briefing', topic: '📰 Briefing quotidien automatisé' },
                    { name: 'nucleaire', topic: '☢️ Alertes nucléaires et CBRN' },
                    { name: 'maritime', topic: '🌊 Incidents maritimes et navigation' },
                    { name: 'catastrophes-naturelles', topic: '🌋 Séismes, tsunamis, volcans' },
                ],
            },
            {
                name: '🇪🇺 Europe',
                channels: [
                    { name: 'index-europe', topic: '📊 Index de tension Europe' },
                ],
            },
            {
                name: '🌍 Moyen-Orient',
                channels: [
                    { name: 'index-moyen-orient', topic: '📊 Index de tension Moyen-Orient' },
                ],
            },
            {
                name: '🌏 Asie',
                channels: [
                    { name: 'index-asie', topic: '📊 Index de tension Asie' },
                ],
            },
            {
                name: '🌍 Afrique',
                channels: [
                    { name: 'index-afrique', topic: '📊 Index de tension Afrique' },
                ],
            },
            {
                name: '🌎 Amériques',
                channels: [
                    { name: 'index-ameriques', topic: '📊 Index de tension Amériques' },
                ],
            },
            {
                name: '⚙️ Configuration',
                channels: [
                    { name: 'panel', topic: '🎛️ Tableau de bord WorldMonitor' },
                    { name: 'alert-config', topic: '🔔 Configuration des alertes' },
                    { name: 'bot-logs', topic: '📋 Logs internes du bot' },
                    { name: 'bot-status', topic: '💚 Statut et santé du bot' },
                ],
            },
        ],
        roles: [
            { name: 'Alerte-Critique', color: 0xFF0000, hoist: true, mentionable: true },
            { name: 'Alerte-Europe', color: 0x005BBB, hoist: false, mentionable: true },
            { name: 'Alerte-MO', color: 0x009B3A, hoist: false, mentionable: true },
            { name: 'WorldMonitor', color: 0x5865F2, hoist: false, mentionable: false },
        ],
        activeContinent: ['europe', 'moyen-orient', 'asie', 'afrique', 'ameriques'],
        activeCategories: ['conflicts', 'military', 'nuclear', 'maritime', 'disasters', 'economy'],
    },

    // ══════════════════════════════════════════════════════════════════════════
    // 🟠 EXPÉRIMENTÉ — Structure par continent avec pays
    // ══════════════════════════════════════════════════════════════════════════
    experienced: {
        name: 'experienced',
        label: { fr: 'Expérimenté', en: 'Experienced' },
        description: { fr: '3 pays par continent + channels spéciaux', en: '3 countries per continent + special channels' },
        emoji: '🟠',
        categories: [
            {
                name: '🌍 WorldMonitor',
                channels: [
                    { name: 'breaking-news', topic: '🚨 Alertes mondiales critiques' },
                    { name: 'index-global', topic: '📊 Index global' },
                    { name: 'daily-briefing', topic: '📰 Briefing quotidien' },
                    { name: 'carte-mondiale', topic: '🗺️ Carte de tension mondiale' },
                    { name: 'mouvements-militaires', topic: '🪖 Mouvements militaires globaux' },
                    { name: 'economie-mondiale', topic: '💰 Économie mondiale' },
                    { name: 'nucleaire', topic: '☢️ Alertes nucléaires' },
                    { name: 'maritime', topic: '🌊 Maritime' },
                    { name: 'catastrophes-naturelles', topic: '🌋 Catastrophes' },
                ],
            },
            {
                name: '🇪🇺 Europe',
                channels: [
                    { name: 'index-europe', topic: '📊 Index Europe' },
                    { name: 'carte-europe', topic: '🗺️ Carte Europe' },
                    { name: 'economie-europe', topic: '💰 Économie Europe' },
                    { name: 'ukraine', topic: '🇺🇦 Ukraine' },
                    { name: 'russie', topic: '🇷🇺 Russie' },
                    { name: 'france', topic: '🇫🇷 France' },
                ],
            },
            {
                name: '🌍 Moyen-Orient',
                channels: [
                    { name: 'index-moyen-orient', topic: '📊 Index Moyen-Orient' },
                    { name: 'carte-moyen-orient', topic: '🗺️ Carte Moyen-Orient' },
                    { name: 'economie-mo', topic: '💰 Économie MO' },
                    { name: 'israel', topic: '🇮🇱 Israël' },
                    { name: 'iran', topic: '🇮🇷 Iran' },
                    { name: 'arabie-saoudite', topic: '🇸🇦 Arabie Saoudite' },
                ],
            },
            {
                name: '🌏 Asie',
                channels: [
                    { name: 'index-asie', topic: '📊 Index Asie' },
                    { name: 'carte-asie', topic: '🗺️ Carte Asie' },
                    { name: 'economie-asie', topic: '💰 Économie Asie' },
                    { name: 'chine', topic: '🇨🇳 Chine' },
                    { name: 'coree-du-nord', topic: '🇰🇵 Corée du Nord' },
                    { name: 'taiwan', topic: '🇹🇼 Taiwan' },
                ],
            },
            {
                name: '🌍 Afrique',
                channels: [
                    { name: 'index-afrique', topic: '📊 Index Afrique' },
                    { name: 'carte-afrique', topic: '🗺️ Carte Afrique' },
                    { name: 'economie-afrique', topic: '💰 Économie Afrique' },
                    { name: 'soudan', topic: '🇸🇩 Soudan' },
                    { name: 'nigeria', topic: '🇳🇬 Nigeria' },
                    { name: 'mali', topic: '🇲🇱 Mali' },
                ],
            },
            {
                name: '🌎 Amériques',
                channels: [
                    { name: 'index-ameriques', topic: '📊 Index Amériques' },
                    { name: 'carte-ameriques', topic: '🗺️ Carte Amériques' },
                    { name: 'economie-ameriques', topic: '💰 Économie Amériques' },
                    { name: 'usa', topic: '🇺🇸 États-Unis' },
                    { name: 'mexique', topic: '🇲🇽 Mexique' },
                    { name: 'bresil', topic: '🇧🇷 Brésil' },
                ],
            },
            {
                name: '⚙️ Configuration',
                channels: [
                    { name: 'panel', topic: '🎛️ Tableau de bord' },
                    { name: 'alert-config', topic: '🔔 Alertes' },
                    { name: 'bot-logs', topic: '📋 Logs' },
                    { name: 'bot-status', topic: '💚 Statut' },
                ],
            },
        ],
        roles: [
            { name: 'Alerte-Critique', color: 0xFF0000, hoist: true, mentionable: true },
            { name: 'Alerte-Europe', color: 0x005BBB, hoist: false, mentionable: true },
            { name: 'Alerte-MO', color: 0x009B3A, hoist: false, mentionable: true },
            { name: 'Alerte-Asie', color: 0xFF8C00, hoist: false, mentionable: true },
            { name: 'Alerte-Afrique', color: 0xFFD700, hoist: false, mentionable: true },
            { name: 'Alerte-Ameriques', color: 0x4169E1, hoist: false, mentionable: true },
            { name: 'WorldMonitor', color: 0x5865F2, hoist: false, mentionable: false },
        ],
        activeContinent: ['europe', 'moyen-orient', 'asie', 'afrique', 'ameriques'],
        activeCategories: ['conflicts', 'military', 'nuclear', 'maritime', 'disasters', 'economy', 'health', 'environment'],
    },

    // ══════════════════════════════════════════════════════════════════════════
    // 🔴 EXPERT — Structure complète maximale
    // ══════════════════════════════════════════════════════════════════════════
    expert: {
        name: 'expert',
        label: { fr: 'Expert', en: 'Expert' },
        description: { fr: 'Structure complète avec 6 pays par continent', en: 'Full structure with 6 countries per continent' },
        emoji: '🔴',
        categories: [
            {
                name: '🌍 WorldMonitor',
                channels: [
                    { name: 'breaking-news', topic: '🚨 Alertes mondiales critiques en temps réel' },
                    { name: 'index-global', topic: '📊 Index de tension mondiale' },
                    { name: 'daily-briefing', topic: '📰 Briefing quotidien automatisé' },
                    { name: 'carte-mondiale', topic: '🗺️ Carte de tension mondiale' },
                    { name: 'mouvements-militaires', topic: '🪖 Mouvements militaires globaux' },
                    { name: 'economie-mondiale', topic: '💰 Économie mondiale' },
                    { name: 'nucleaire', topic: '☢️ Alertes nucléaires et CBRN' },
                    { name: 'maritime', topic: '🌊 Incidents maritimes et navigation' },
                    { name: 'catastrophes-naturelles', topic: '🌋 Séismes, tsunamis, volcans' },
                    { name: 'pannes-blackouts', topic: '⚡ Pannes électriques et infrastructures' },
                ],
            },
            {
                name: '🇪🇺 Europe',
                channels: [
                    { name: 'index-europe', topic: '📊 Index de tension Europe' },
                    { name: 'carte-europe', topic: '🗺️ Carte Europe' },
                    { name: 'mouvements-troupes-europe', topic: '🪖 Mouvements de troupes Europe' },
                    { name: 'economie-europe', topic: '💰 Économie Europe' },
                    { name: 'france', topic: '🇫🇷 France' },
                    { name: 'ukraine', topic: '🇺🇦 Ukraine' },
                    { name: 'russie', topic: '🇷🇺 Russie' },
                    { name: 'royaume-uni', topic: '🇬🇧 Royaume-Uni' },
                    { name: 'allemagne', topic: '🇩🇪 Allemagne' },
                    { name: 'pologne', topic: '🇵🇱 Pologne' },
                ],
            },
            {
                name: '🌍 Moyen-Orient',
                channels: [
                    { name: 'index-moyen-orient', topic: '📊 Index Moyen-Orient' },
                    { name: 'carte-moyen-orient', topic: '🗺️ Carte Moyen-Orient' },
                    { name: 'mouvements-troupes-mo', topic: '🪖 Mouvements de troupes MO' },
                    { name: 'economie-mo', topic: '💰 Économie Moyen-Orient' },
                    { name: 'israel', topic: '🇮🇱 Israël / Palestine' },
                    { name: 'iran', topic: '🇮🇷 Iran' },
                    { name: 'arabie-saoudite', topic: '🇸🇦 Arabie Saoudite' },
                    { name: 'turquie', topic: '🇹🇷 Turquie' },
                    { name: 'syrie', topic: '🇸🇾 Syrie' },
                    { name: 'yemen', topic: '🇾🇪 Yémen' },
                ],
            },
            {
                name: '🌏 Asie',
                channels: [
                    { name: 'index-asie', topic: '📊 Index Asie' },
                    { name: 'carte-asie', topic: '🗺️ Carte Asie' },
                    { name: 'mouvements-troupes-asie', topic: '🪖 Mouvements de troupes Asie' },
                    { name: 'economie-asie', topic: '💰 Économie Asie' },
                    { name: 'chine', topic: '🇨🇳 Chine' },
                    { name: 'taiwan', topic: '🇹🇼 Taiwan' },
                    { name: 'coree-du-nord', topic: '🇰🇵 Corée du Nord' },
                    { name: 'coree-du-sud', topic: '🇰🇷 Corée du Sud' },
                    { name: 'japon', topic: '🇯🇵 Japon' },
                    { name: 'inde', topic: '🇮🇳 Inde' },
                ],
            },
            {
                name: '🌍 Afrique',
                channels: [
                    { name: 'index-afrique', topic: '📊 Index Afrique' },
                    { name: 'carte-afrique', topic: '🗺️ Carte Afrique' },
                    { name: 'mouvements-troupes-afrique', topic: '🪖 Mouvements de troupes Afrique' },
                    { name: 'economie-afrique', topic: '💰 Économie Afrique' },
                    { name: 'egypte', topic: '🇪🇬 Égypte' },
                    { name: 'soudan', topic: '🇸🇩 Soudan' },
                    { name: 'nigeria', topic: '🇳🇬 Nigeria' },
                    { name: 'rd-congo', topic: '🇨🇩 RD Congo' },
                    { name: 'mali', topic: '🇲🇱 Mali' },
                    { name: 'ethiopie', topic: '🇪🇹 Éthiopie' },
                ],
            },
            {
                name: '🌎 Amériques',
                channels: [
                    { name: 'index-ameriques', topic: '📊 Index Amériques' },
                    { name: 'carte-ameriques', topic: '🗺️ Carte Amériques' },
                    { name: 'mouvements-troupes-ameriques', topic: '🪖 Mouvements de troupes Amériques' },
                    { name: 'economie-ameriques', topic: '💰 Économie Amériques' },
                    { name: 'usa', topic: '🇺🇸 États-Unis' },
                    { name: 'bresil', topic: '🇧🇷 Brésil' },
                    { name: 'mexique', topic: '🇲🇽 Mexique' },
                    { name: 'canada', topic: '🇨🇦 Canada' },
                    { name: 'venezuela', topic: '🇻🇪 Venezuela' },
                    { name: 'colombie', topic: '🇨🇴 Colombie' },
                ],
            },
            {
                name: '⚙️ Configuration',
                channels: [
                    { name: 'panel', topic: '🎛️ Tableau de bord WorldMonitor' },
                    { name: 'alert-config', topic: '🔔 Configuration des alertes' },
                    { name: 'bot-logs', topic: '📋 Logs internes du bot' },
                    { name: 'bot-status', topic: '💚 Statut et santé du bot' },
                ],
            },
        ],
        roles: [
            { name: 'Alerte-Critique', color: 0xFF0000, hoist: true, mentionable: true },
            { name: 'Alerte-Europe', color: 0x005BBB, hoist: false, mentionable: true },
            { name: 'Alerte-MO', color: 0x009B3A, hoist: false, mentionable: true },
            { name: 'Alerte-Asie', color: 0xFF8C00, hoist: false, mentionable: true },
            { name: 'Alerte-Afrique', color: 0xFFD700, hoist: false, mentionable: true },
            { name: 'Alerte-Ameriques', color: 0x4169E1, hoist: false, mentionable: true },
            { name: 'Alerte-Nucleaire', color: 0xFF6B00, hoist: false, mentionable: true },
            { name: 'Alerte-Maritime', color: 0x0099FF, hoist: false, mentionable: true },
            { name: 'WorldMonitor', color: 0x5865F2, hoist: false, mentionable: false },
        ],
        activeContinent: ['europe', 'moyen-orient', 'asie', 'afrique', 'ameriques'],
        activeCategories: ['conflicts', 'military', 'nuclear', 'maritime', 'disasters', 'economy', 'health', 'environment'],
    },
};

// ─── Presets Tech Monitor ─────────────────────────────────────────────────────
const TECH_PRESETS = {
    basic: {
        name: 'basic',
        label: { fr: 'Basique', en: 'Basic' },
        channels: [
            { name: 'tech-ai', topic: '🤖 Intelligence Artificielle' },
            { name: 'tech-general', topic: '💻 Tech Général' },
        ],
    },
    standard: {
        name: 'standard',
        label: { fr: 'Standard', en: 'Standard' },
        channels: [
            { name: 'tech-ai', topic: '🤖 Intelligence Artificielle' },
            { name: 'tech-hardware', topic: '🖥️ Hardware & GPU' },
            { name: 'tech-cyber', topic: '🔒 Cybersécurité' },
            { name: 'tech-general', topic: '💻 Tech Général' },
        ],
    },
    full: {
        name: 'full',
        label: { fr: 'Complet', en: 'Full' },
        channels: [
            { name: 'tech-ai', topic: '🤖 Intelligence Artificielle' },
            { name: 'tech-hardware', topic: '🖥️ Hardware & GPU' },
            { name: 'tech-cyber', topic: '🔒 Cybersécurité' },
            { name: 'tech-general', topic: '💻 Tech Général' },
            { name: 'tech-gaming', topic: '🎮 Gaming' },
            { name: 'tech-crypto', topic: '🪙 Crypto & Blockchain' },
        ],
    },
};

// ─── Mapping channel → pays (pour le routage des news) ────────────────────────
// Convention : country-{code_iso_lowercase}
const COUNTRY_CHANNEL_MAP = {
    // Europe
    'france': { channelKey: 'country-fr', isoCode: 'FR' },
    'ukraine': { channelKey: 'country-ua', isoCode: 'UA' },
    'russie': { channelKey: 'country-ru', isoCode: 'RU' },
    'royaume-uni': { channelKey: 'country-gb', isoCode: 'GB' },
    'allemagne': { channelKey: 'country-de', isoCode: 'DE' },
    'pologne': { channelKey: 'country-pl', isoCode: 'PL' },
    // Moyen-Orient
    'israel': { channelKey: 'country-il', isoCode: 'IL' },
    'iran': { channelKey: 'country-ir', isoCode: 'IR' },
    'arabie-saoudite': { channelKey: 'country-sa', isoCode: 'SA' },
    'turquie': { channelKey: 'country-tr', isoCode: 'TR' },
    'syrie': { channelKey: 'country-sy', isoCode: 'SY' },
    'yemen': { channelKey: 'country-ye', isoCode: 'YE' },
    // Asie
    'chine': { channelKey: 'country-cn', isoCode: 'CN' },
    'taiwan': { channelKey: 'country-tw', isoCode: 'TW' },
    'coree-du-nord': { channelKey: 'country-kp', isoCode: 'KP' },
    'coree-du-sud': { channelKey: 'country-kr', isoCode: 'KR' },
    'japon': { channelKey: 'country-jp', isoCode: 'JP' },
    'inde': { channelKey: 'country-in', isoCode: 'IN' },
    // Afrique
    'egypte': { channelKey: 'country-eg', isoCode: 'EG' },
    'soudan': { channelKey: 'country-sd', isoCode: 'SD' },
    'nigeria': { channelKey: 'country-ng', isoCode: 'NG' },
    'rd-congo': { channelKey: 'country-cd', isoCode: 'CD' },
    'mali': { channelKey: 'country-ml', isoCode: 'ML' },
    'ethiopie': { channelKey: 'country-et', isoCode: 'ET' },
    // Amériques
    'usa': { channelKey: 'country-us', isoCode: 'US' },
    'bresil': { channelKey: 'country-br', isoCode: 'BR' },
    'mexique': { channelKey: 'country-mx', isoCode: 'MX' },
    'canada': { channelKey: 'country-ca', isoCode: 'CA' },
    'venezuela': { channelKey: 'country-ve', isoCode: 'VE' },
    'colombie': { channelKey: 'country-co', isoCode: 'CO' },
};

/**
 * Retourne le preset par son nom
 * @param {string} name
 * @returns {object|null}
 */
function getPreset(name) {
    return PRESETS[name] || null;
}

/**
 * Retourne le preset tech par son nom
 * @param {string} name
 * @returns {object|null}
 */
function getTechPreset(name) {
    return TECH_PRESETS[name] || null;
}

module.exports = {
    PRESETS,
    TECH_PRESETS,
    COUNTRY_CHANNEL_MAP,
    getPreset,
    getTechPreset,
};
