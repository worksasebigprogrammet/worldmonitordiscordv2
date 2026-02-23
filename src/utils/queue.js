// src/utils/queue.js
// File de priorité pour les publications Discord
// Respecte le rate limit de 30 messages/minute
// Les alertes critiques passent en premier

'use strict';

const logger = require('./logger');
const { RATE_LIMITS } = require('../config/constants');

// Délai entre chaque message (60s / 30 msg = 2s minimum)
const MIN_DELAY_MS = Math.ceil(60000 / RATE_LIMITS.DISCORD_MESSAGES_PER_MINUTE);

class PriorityQueue {
    constructor() {
        // Trois niveaux de priorité
        this.queues = {
            critical: [],  // Niveau 0 : alertes critiques (nucléaire, breaking)
            high: [],  // Niveau 1 : sévérité haute
            normal: [],  // Niveau 2 : toutes les autres news
        };

        this.isProcessing = false;
        this.lastSentAt = 0;
        this.sentThisMinute = 0;
        this.minuteStart = Date.now();
        this.totalSent = 0;
        this.totalDropped = 0;
    }

    /**
     * Ajoute un item dans la file
     * @param {Function} fn - Fonction async à exécuter
     * @param {string} priority - 'critical' | 'high' | 'normal'
     * @param {string} label - Description pour les logs
     */
    enqueue(fn, priority = 'normal', label = 'message') {
        if (!['critical', 'high', 'normal'].includes(priority)) {
            priority = 'normal';
        }

        this.queues[priority].push({ fn, label, enqueuedAt: Date.now() });
        logger.debug(`[Queue] +1 ${priority} : "${label}" (total: ${this.size()})`);

        if (!this.isProcessing) {
            this.process();
        }
    }

    /**
     * Traite la file en respectant le rate limit
     */
    async process() {
        if (this.isProcessing) return;
        this.isProcessing = true;

        while (this.size() > 0) {
            // Récupérer le prochain item par priorité
            const item = this._dequeue();
            if (!item) break;

            // Vérifier le rate limit par minute
            const now = Date.now();
            if (now - this.minuteStart >= 60000) {
                // Réinitialiser le compteur de la minute
                this.minuteStart = now;
                this.sentThisMinute = 0;
            }

            if (this.sentThisMinute >= RATE_LIMITS.DISCORD_MESSAGES_PER_MINUTE) {
                // Attendre la prochaine minute
                const waitMs = 60000 - (now - this.minuteStart) + 100;
                logger.warn(`[Queue] Rate limit atteint — pause ${Math.ceil(waitMs / 1000)}s`);
                await this._sleep(waitMs);
                this.sentThisMinute = 0;
                this.minuteStart = Date.now();
            }

            // Respecter le délai minimum entre messages
            const elapsed = Date.now() - this.lastSentAt;
            if (elapsed < MIN_DELAY_MS) {
                await this._sleep(MIN_DELAY_MS - elapsed);
            }

            // Exécuter la fonction
            try {
                await item.fn();
                this.sentThisMinute++;
                this.totalSent++;
                this.lastSentAt = Date.now();
                logger.debug(`[Queue] ✓ "${item.label}" envoyé (${this.sentThisMinute}/${RATE_LIMITS.DISCORD_MESSAGES_PER_MINUTE} cette minute)`);
            } catch (error) {
                logger.error(`[Queue] ✗ Erreur "${item.label}" :`, error.message);
                this.totalDropped++;
            }
        }

        this.isProcessing = false;
    }

    /**
     * Récupère le prochain item avec priorité critique > haute > normale
     * @private
     */
    _dequeue() {
        if (this.queues.critical.length > 0) return this.queues.critical.shift();
        if (this.queues.high.length > 0) return this.queues.high.shift();
        if (this.queues.normal.length > 0) return this.queues.normal.shift();
        return null;
    }

    /**
     * Nombre total d'items dans toutes les files
     */
    size() {
        return this.queues.critical.length + this.queues.high.length + this.queues.normal.length;
    }

    /**
     * Vide toutes les files
     */
    clear() {
        this.queues.critical = [];
        this.queues.high = [];
        this.queues.normal = [];
        logger.warn('[Queue] Files vidées');
    }

    /**
     * Retourne des statistiques sur la file
     */
    getStats() {
        return {
            critical: this.queues.critical.length,
            high: this.queues.high.length,
            normal: this.queues.normal.length,
            total: this.size(),
            isProcessing: this.isProcessing,
            sentThisMinute: this.sentThisMinute,
            totalSent: this.totalSent,
            totalDropped: this.totalDropped,
        };
    }

    /**
     * Pause async
     * @param {number} ms
     * @private
     */
    _sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

// ─── Instance singleton ──────────────────────────────────────────────────────
const globalQueue = new PriorityQueue();

module.exports = globalQueue;
module.exports.PriorityQueue = PriorityQueue;
