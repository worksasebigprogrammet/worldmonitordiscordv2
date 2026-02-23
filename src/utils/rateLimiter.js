// src/utils/rateLimiter.js
// Rate limiter par API (DeepL, NewsAPI, Discord)
// Compteurs persistants en mémoire avec reset automatique

'use strict';

const logger = require('./logger');
const { RATE_LIMITS } = require('../config/constants');

class RateLimiter {
    constructor(name, limit, windowMs) {
        this.name = name;
        this.limit = limit;
        this.windowMs = windowMs;
        this.count = 0;
        this.windowStart = Date.now();
        this.totalBlocked = 0;
    }

    /**
     * Vérifie si une requête peut être effectuée
     * @returns {boolean}
     */
    canMakeRequest() {
        this._maybeReset();
        return this.count < this.limit;
    }

    /**
     * Enregistre une requête effectuée
     * @returns {boolean} - false si rate limit dépassé
     */
    consume() {
        this._maybeReset();
        if (this.count >= this.limit) {
            this.totalBlocked++;
            logger.warn(`[RateLimit:${this.name}] Limite atteinte (${this.count}/${this.limit})`);
            return false;
        }
        this.count++;
        return true;
    }

    /**
     * Nombre de requêtes restantes
     */
    remaining() {
        this._maybeReset();
        return Math.max(0, this.limit - this.count);
    }

    /**
     * Millisecondes avant le prochain reset
     */
    msUntilReset() {
        return Math.max(0, this.windowMs - (Date.now() - this.windowStart));
    }

    /**
     * Statistiques du rate limiter
     */
    getStats() {
        return {
            name: this.name,
            count: this.count,
            limit: this.limit,
            remaining: this.remaining(),
            windowMs: this.windowMs,
            msUntilReset: this.msUntilReset(),
            totalBlocked: this.totalBlocked,
        };
    }

    /**
     * Reset si la fenêtre est expirée
     * @private
     */
    _maybeReset() {
        if (Date.now() - this.windowStart >= this.windowMs) {
            this.count = 0;
            this.windowStart = Date.now();
        }
    }
}

// ─── Instances des rate limiters ─────────────────────────────────────────────

// DeepL Free : 500 000 caractères/mois → approximation : ~16 000 chars/jour
// On limite à 10 000 chars/heure pour sécurité
const deeplLimiter = new RateLimiter('DeepL', 10000, 60 * 60 * 1000);

// NewsAPI : 100 requêtes/jour
const newsApiLimiter = new RateLimiter('NewsAPI', 100, 24 * 60 * 60 * 1000);

// Discord webhook : 30 messages/minute (géré aussi par queue.js)
const discordLimiter = new RateLimiter('Discord', 30, 60 * 1000);

// RSS : pas de limite stricte, mais on espace les requêtes
const rssLimiter = new RateLimiter('RSS', 100, 60 * 1000);

// ─── Compteur DeepL par caractères (spécial) ─────────────────────────────────
const deeplCharLimiter = {
    used: 0,
    limit: RATE_LIMITS.DEEPL_CHARS_PER_MONTH,
    monthStart: new Date(),

    canTranslate(charCount) {
        this._maybeResetMonth();
        return this.used + charCount <= this.limit;
    },

    consume(charCount) {
        this._maybeResetMonth();
        if (this.used + charCount > this.limit) {
            logger.warn(`[RateLimit:DeepL] Quota mensuel presque atteint (${this.used}/${this.limit} chars)`);
            return false;
        }
        this.used += charCount;
        return true;
    },

    remaining() {
        this._maybeResetMonth();
        return this.limit - this.used;
    },

    _maybeResetMonth() {
        const now = new Date();
        if (now.getMonth() !== this.monthStart.getMonth() ||
            now.getFullYear() !== this.monthStart.getFullYear()) {
            this.used = 0;
            this.monthStart = now;
            logger.info('[RateLimit:DeepL] Quota mensuel resetté');
        }
    },
};

module.exports = {
    RateLimiter,
    deeplLimiter,
    deeplCharLimiter,
    newsApiLimiter,
    discordLimiter,
    rssLimiter,

    /**
     * Retourne les stats de tous les rate limiters
     */
    getAllStats() {
        return {
            deepl: { ...deeplLimiter.getStats(), charsUsed: deeplCharLimiter.used, charsLimit: deeplCharLimiter.limit },
            newsApi: newsApiLimiter.getStats(),
            discord: discordLimiter.getStats(),
            rss: rssLimiter.getStats(),
        };
    },
};
