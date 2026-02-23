// src/config/categories.js
// Définition complète des catégories de news
// Chaque catégorie possède ses mots-clés, son emoji, son canal Discord, et sa sévérité par défaut

'use strict';

// ─── Définition des catégories ───────────────────────────────────────────────
const CATEGORIES = {
    // ── Catégories mondiales ─────────────────────────────────────────────────
    conflicts: {
        id: 'conflicts',
        label: { fr: 'Conflits & Géopolitique', en: 'Conflicts & Geopolitics' },
        emoji: '⚔️',
        channelName: 'breaking-news',
        defaultSeverity: 'high',
        color: 0xFF4444,
        keywords: [
            'war', 'conflict', 'attack', 'strike', 'bombing', 'missile', 'drone', 'airstrike',
            'battle', 'offensive', 'ceasefire', 'truce', 'coup', 'invasion', 'occupation',
            'guerrilla', 'insurgency', 'genocide', 'massacre', 'civil war', 'armistice',
            'guerre', 'conflit', 'attaque', 'frappe', 'bombardement', 'missile', 'drones',
            'offensive', 'cessez-le-feu', 'coup d\'état', 'invasion', 'occupation',
            'genocide', 'massacre', 'guerre civile', 'armistice',
        ],
    },

    military: {
        id: 'military',
        label: { fr: 'Militaire & Défense', en: 'Military & Defense' },
        emoji: '🪖',
        channelName: 'mouvements-militaires',
        defaultSeverity: 'high',
        color: 0x8B0000,
        keywords: [
            'military', 'army', 'navy', 'air force', 'troops', 'soldiers', 'deployment',
            'maneuver', 'exercises', 'nato', 'pentagon', 'defense', 'weapon', 'arsenal',
            'tank', 'fighter jet', 'submarine', 'aircraft carrier', 'battalion', 'brigade',
            'militaire', 'armée', 'marine', 'soldats', 'déploiement', 'manœuvres',
            'exercices', 'otan', 'défense', 'armes', 'arsenal', 'char', 'sous-marin',
        ],
    },

    nuclear: {
        id: 'nuclear',
        label: { fr: 'Nucléaire & CBRN', en: 'Nuclear & CBRN' },
        emoji: '☢️',
        channelName: 'nucleaire',
        defaultSeverity: 'critical',
        color: 0xFF6B00,
        keywords: [
            'nuclear', 'nuke', 'atomic', 'warhead', 'ballistic missile', 'icbm', 'uranium',
            'plutonium', 'radiation', 'radioactive', 'dirty bomb', 'chemical weapon',
            'biological weapon', 'nerve agent', 'sarin', 'novichok', 'proliferation',
            'nucléaire', 'bombe atomique', 'ogive', 'missile balistique', 'uranium',
            'plutonium', 'radiation', 'radioactif', 'arme chimique', 'arme biologique',
            'prolifération', 'désarmement',
        ],
    },

    maritime: {
        id: 'maritime',
        label: { fr: 'Maritime & Navigation', en: 'Maritime & Shipping' },
        emoji: '🌊',
        channelName: 'maritime',
        defaultSeverity: 'medium',
        color: 0x0099FF,
        keywords: [
            'ship', 'vessel', 'tanker', 'cargo', 'aircraft carrier', 'submarine', 'fleet',
            'port', 'shipping', 'maritime', 'navy', 'piracy', 'hijack', 'strait', 'canal',
            'red sea', 'suez', 'hormuz', 'bab-el-mandeb', 'south china sea',
            'navire', 'pétrolier', 'cargo', 'flotte', 'port', 'piraterie', 'détroit',
            'mer rouge', 'canal de suez', 'mer de chine',
        ],
    },

    disasters: {
        id: 'disasters',
        label: { fr: 'Catastrophes Naturelles', en: 'Natural Disasters' },
        emoji: '🌋',
        channelName: 'catastrophes-naturelles',
        defaultSeverity: 'high',
        color: 0xFF8C00,
        keywords: [
            'earthquake', 'magnitude', 'tsunami', 'volcano', 'eruption', 'hurricane',
            'typhoon', 'cyclone', 'tornado', 'flood', 'wildfire', 'avalanche', 'landslide',
            'drought', 'famine', 'disaster', 'casualty', 'victims', 'richter',
            'séisme', 'tremblement de terre', 'magnitude', 'tsunami', 'volcan', 'éruption',
            'ouragan', 'typhon', 'cyclone', 'tornade', 'inondation', 'incendie de forêt',
            'avalanche', 'glissement de terrain', 'sécheresse', 'famine', 'catastrophe',
        ],
    },

    economy: {
        id: 'economy',
        label: { fr: 'Économie & Finance', en: 'Economy & Finance' },
        emoji: '💰',
        channelName: 'economie-mondiale',
        defaultSeverity: 'medium',
        color: 0x00C853,
        keywords: [
            'economy', 'gdp', 'inflation', 'recession', 'stock market', 'fed', 'ecb', 'imf',
            'world bank', 'trade war', 'sanctions', 'tariffs', 'currency', 'debt', 'crisis',
            'oil price', 'interest rate', 'bond', 'nasdaq', 'bitcoin', 'cryptocurrency',
            'économie', 'pib', 'inflation', 'récession', 'bourse', 'banque centrale',
            'guerre commerciale', 'sanctions', 'droits de douane', 'crise', 'prix du pétrole',
            'taux d\'intérêt', 'cryptomonnaie', 'dette',
        ],
    },

    health: {
        id: 'health',
        label: { fr: 'Santé & Pandémies', en: 'Health & Pandemics' },
        emoji: '🏥',
        channelName: 'breaking-news',
        defaultSeverity: 'high',
        color: 0x4CAF50,
        keywords: [
            'pandemic', 'epidemic', 'outbreak', 'virus', 'variant', 'mpox', 'ebola',
            'cholera', 'vaccine', 'who', 'mortality', 'infection', 'pathogen', 'quarantine',
            'pandémie', 'épidémie', 'épidémie', 'virus', 'variant', 'vaccin', 'oms',
            'mortalité', 'infection', 'pathogène', 'quarantaine', 'confinement',
        ],
    },

    environment: {
        id: 'environment',
        label: { fr: 'Environnement & Climat', en: 'Environment & Climate' },
        emoji: '🌿',
        channelName: 'breaking-news',
        defaultSeverity: 'medium',
        color: 0x66BB6A,
        keywords: [
            'climate', 'global warming', 'carbon', 'emissions', 'deforestation', 'pollution',
            'renewable energy', 'solar', 'wind power', 'biodiversity', 'cop', 'paris agreement',
            'climat', 'réchauffement climatique', 'carbone', 'émissions', 'déforestation',
            'pollution', 'énergie renouvelable', 'solaire', 'éolien', 'biodiversité',
        ],
    },

    // ── Catégories tech ──────────────────────────────────────────────────────
    tech_ai: {
        id: 'tech_ai',
        label: { fr: 'IA & Machine Learning', en: 'AI & Machine Learning' },
        emoji: '🤖',
        channelName: 'tech-ai',
        defaultSeverity: 'info',
        color: 0x7C4DFF,
        keywords: [
            'artificial intelligence', 'machine learning', 'deep learning', 'gpt', 'llm',
            'openai', 'anthropic', 'gemini', 'claude', 'chatgpt', 'neural network',
            'intelligence artificielle', 'apprentissage automatique', 'réseau de neurones',
        ],
    },

    tech_hardware: {
        id: 'tech_hardware',
        label: { fr: 'Hardware & GPU', en: 'Hardware & GPU' },
        emoji: '🖥️',
        channelName: 'tech-hardware',
        defaultSeverity: 'info',
        color: 0x00BCD4,
        keywords: [
            'gpu', 'cpu', 'processor', 'chip', 'nvidia', 'amd', 'intel', 'apple silicon',
            'semiconductor', 'graphics card', 'rtx', 'radeon', 'benchmark',
            'processeur', 'puce', 'semi-conducteur', 'carte graphique',
        ],
    },

    tech_cyber: {
        id: 'tech_cyber',
        label: { fr: 'Cybersécurité', en: 'Cybersecurity' },
        emoji: '🔒',
        channelName: 'tech-cyber',
        defaultSeverity: 'medium',
        color: 0xF44336,
        keywords: [
            'cyberattack', 'hacker', 'ransomware', 'data breach', 'vulnerability', 'cve',
            'malware', 'phishing', 'ddos', 'zero-day', 'apt', 'nation-state',
            'cyberattaque', 'piratage', 'rançongiciel', 'fuite de données', 'vulnérabilité',
            'logiciel malveillant', 'hameçonnage', 'attaque informatique',
        ],
    },

    tech_general: {
        id: 'tech_general',
        label: { fr: 'Tech Général', en: 'General Tech' },
        emoji: '💻',
        channelName: 'tech-general',
        defaultSeverity: 'info',
        color: 0x607D8B,
        keywords: [
            'technology', 'startup', 'silicon valley', 'big tech', 'apple', 'google',
            'microsoft', 'amazon', 'meta', 'social media', 'app', 'platform',
            'technologie', 'réseaux sociaux', 'application', 'plateforme',
        ],
    },

    tech_gaming: {
        id: 'tech_gaming',
        label: { fr: 'Gaming', en: 'Gaming' },
        emoji: '🎮',
        channelName: 'tech-gaming',
        defaultSeverity: 'info',
        color: 0xE91E63,
        keywords: [
            'gaming', 'game', 'esports', 'playstation', 'xbox', 'nintendo', 'steam', 'twitch',
            'jeu vidéo', 'jeux', 'esport',
        ],
    },

    tech_crypto: {
        id: 'tech_crypto',
        label: { fr: 'Crypto & Blockchain', en: 'Crypto & Blockchain' },
        emoji: '🪙',
        channelName: 'tech-crypto',
        defaultSeverity: 'info',
        color: 0xF9A825,
        keywords: [
            'bitcoin', 'ethereum', 'crypto', 'blockchain', 'defi', 'nft', 'web3',
            'coinbase', 'binance', 'stablecoin', 'altcoin', 'satoshi',
            'cryptomonnaie', 'cryptoactif',
        ],
    },
};

// ─── Liste des catégories mondiales (hors tech) ──────────────────────────────
const WORLD_CATEGORIES = ['conflicts', 'military', 'nuclear', 'maritime', 'disasters', 'economy', 'health', 'environment'];

// ─── Liste des catégories tech ────────────────────────────────────────────────
const TECH_CATEGORIES = ['tech_ai', 'tech_hardware', 'tech_cyber', 'tech_general', 'tech_gaming', 'tech_crypto'];

/**
 * Détecte la catégorie d'un article en fonction de ses mots-clés
 * @param {string} text - Texte à analyser (titre + description)
 * @returns {string} - ID de la catégorie détectée
 */
function detectCategory(text) {
    if (!text || typeof text !== 'string') return 'conflicts';

    const lowerText = text.toLowerCase();
    const scores = {};

    for (const [catId, cat] of Object.entries(CATEGORIES)) {
        scores[catId] = 0;
        for (const keyword of cat.keywords) {
            if (lowerText.includes(keyword.toLowerCase())) {
                scores[catId]++;
            }
        }
    }

    // Retourner la catégorie avec le score le plus élevé
    let best = 'conflicts';
    let bestScore = 0;

    for (const [catId, score] of Object.entries(scores)) {
        if (score > bestScore) {
            bestScore = score;
            best = catId;
        }
    }

    return best;
}

/**
 * Retourne les informations d'une catégorie
 * @param {string} catId
 * @returns {object|null}
 */
function getCategoryInfo(catId) {
    return CATEGORIES[catId] || null;
}

module.exports = {
    CATEGORIES,
    WORLD_CATEGORIES,
    TECH_CATEGORIES,
    detectCategory,
    getCategoryInfo,
};
