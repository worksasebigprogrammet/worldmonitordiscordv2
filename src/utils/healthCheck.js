// src/utils/healthCheck.js
// Health check de toutes les APIs et sources du bot
// Vérifie la disponibilité de Discord, MongoDB, DeepL, sources RSS

'use strict';

const axios = require('axios');
const logger = require('./logger');
const { isMongoConnected } = require('../database/connection');

// État de santé global du bot
const healthState = {
    discord: false,
    mongodb: false,
    deepl: false,
    rssActive: 0,
    rssFailed: 0,
    lastCheck: null,
    startedAt: Date.now(),
};

/**
 * Vérifie la santé de MongoDB
 */
async function checkMongoDB() {
    try {
        const connected = isMongoConnected();
        healthState.mongodb = connected;
        return { ok: connected, message: connected ? 'Connected' : 'Disconnected' };
    } catch (err) {
        healthState.mongodb = false;
        return { ok: false, message: err.message };
    }
}

/**
 * Vérifie la santé de DeepL API
 */
async function checkDeepL() {
    if (!process.env.DEEPL_API_KEY) {
        healthState.deepl = false;
        return { ok: false, message: 'No API key' };
    }
    try {
        const response = await axios.get('https://api-free.deepl.com/v2/usage', {
            headers: { Authorization: `DeepL-Auth-Key ${process.env.DEEPL_API_KEY}` },
            timeout: 5000,
        });
        healthState.deepl = response.status === 200;
        const { character_count, character_limit } = response.data;
        return {
            ok: true,
            message: `${character_count}/${character_limit} chars used`,
            data: response.data,
        };
    } catch (err) {
        healthState.deepl = false;
        return { ok: false, message: err.message };
    }
}

/**
 * Vérifie la disponibilité d'une URL RSS
 * @param {string} url
 * @param {number} timeoutMs
 */
async function checkRSSUrl(url, timeoutMs = 5000) {
    try {
        const response = await axios.head(url, {
            timeout: timeoutMs,
            maxRedirects: 3,
            validateStatus: (status) => status < 500,
        });
        return { ok: response.status < 400, status: response.status };
    } catch (err) {
        return { ok: false, status: 0, message: err.message };
    }
}

/**
 * Vérifie un lot de sources RSS (staggeré pour éviter les timeouts simultanés)
 * @param {Array} sources
 * @param {number} batchSize
 */
async function checkRSSSources(sources, batchSize = 10) {
    const results = [];
    let active = 0;
    let failed = 0;

    for (let i = 0; i < sources.length; i += batchSize) {
        const batch = sources.slice(i, i + batchSize);
        const checks = await Promise.allSettled(
            batch.map(s => checkRSSUrl(s.url, 8000))
        );

        for (let j = 0; j < batch.length; j++) {
            const source = batch[j];
            const result = checks[j];
            const ok = result.status === 'fulfilled' && result.value?.ok;
            if (ok) {
                active++;
            } else {
                failed++;
                logger.debug(`[HealthCheck] Source KO : ${source.name}`);
            }
            results.push({ name: source.name, url: source.url, ok });
        }

        // Petite pause entre les batches
        if (i + batchSize < sources.length) {
            await new Promise(r => setTimeout(r, 500));
        }
    }

    healthState.rssActive = active;
    healthState.rssFailed = failed;

    return { active, failed, results };
}

/**
 * Health check complet de toutes les APIs
 * @param {object} client - Client Discord.js
 */
async function fullHealthCheck(client) {
    const startTime = Date.now();
    logger.info('[HealthCheck] Démarrage du health check complet...');

    const [mongoStatus, deeplStatus] = await Promise.allSettled([
        checkMongoDB(),
        checkDeepL(),
    ]);

    // Discord status
    healthState.discord = client?.isReady() ?? false;
    healthState.lastCheck = new Date();

    const duration = Date.now() - startTime;
    const report = {
        discord: { ok: healthState.discord },
        mongodb: mongoStatus.status === 'fulfilled' ? mongoStatus.value : { ok: false, message: 'Check failed' },
        deepl: deeplStatus.status === 'fulfilled' ? deeplStatus.value : { ok: false, message: 'Check failed' },
        uptime: getUptime(),
        duration,
    };

    const allOk = report.discord.ok && report.mongodb.ok;
    logger.info(`[HealthCheck] Terminé en ${duration}ms — Discord:${report.discord.ok} MongoDB:${report.mongodb.ok} DeepL:${report.deepl.ok}`);

    return { ok: allOk, ...report };
}

/**
 * Retourne l'uptime formaté
 */
function getUptime() {
    const ms = Date.now() - healthState.startedAt;
    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (days > 0) return `${days}j ${hours % 24}h ${minutes % 60}m`;
    if (hours > 0) return `${hours}h ${minutes % 60}m ${seconds % 60}s`;
    if (minutes > 0) return `${minutes}m ${seconds % 60}s`;
    return `${seconds}s`;
}

/**
 * Retourne l'utilisation mémoire
 */
function getMemoryUsage() {
    const mem = process.memoryUsage();
    return {
        heapUsed: Math.round(mem.heapUsed / 1024 / 1024),
        heapTotal: Math.round(mem.heapTotal / 1024 / 1024),
        rss: Math.round(mem.rss / 1024 / 1024),
        external: Math.round(mem.external / 1024 / 1024),
    };
}

module.exports = {
    healthState,
    checkMongoDB,
    checkDeepL,
    checkRSSUrl,
    checkRSSSources,
    fullHealthCheck,
    getUptime,
    getMemoryUsage,
};
