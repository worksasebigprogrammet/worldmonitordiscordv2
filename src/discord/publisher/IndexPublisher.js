// src/discord/publisher/IndexPublisher.js
// Publie et actualise l'index de tension dans le channel #index-tension
// Met à jour le message épinglé toutes les 30 minutes

'use strict';

const logger = require('../../utils/logger');
const queue = require('../../utils/queue');
const ServerConfig = require('../../database/models/ServerConfig');
const IndexCalculator = require('../../processors/IndexCalculator');
const { buildIndexEmbed } = require('../embeds/newsEmbed');

class IndexPublisher {
    constructor(client) {
        this.client = client;
        this.calculator = new IndexCalculator();
        this.totalUpdated = 0;
    }

    /**
     * Publie/actualise l'index dans tous les serveurs actifs
     */
    async publishAll() {
        try {
            // Calculer l'index une seule fois pour tous les serveurs
            const indexData = await this.calculator.calculate();
            const configs = await ServerConfig.find({ active: true });

            for (const config of configs) {
                await this._updateServer(config, indexData);
            }
        } catch (error) {
            logger.error('[IndexPublisher] Erreur publication globale :', error.message);
        }
    }

    /**
     * Met à jour l'index pour un serveur spécifique
     * @param {object} config
     * @param {object} indexData
     * @private
     */
    async _updateServer(config, indexData) {
        // Chercher le channel index-tension
        const channelId = config.channels.get('index-tension');
        if (!channelId) return;

        const lang = config.language || 'fr';
        const embed = buildIndexEmbed(indexData, lang);

        queue.enqueue(async () => {
            try {
                const channel = await this.client.channels.fetch(channelId);
                if (!channel || !channel.isTextBased()) return;

                // Éditer le message existant si possible
                if (config.indexMessageId) {
                    try {
                        const msg = await channel.messages.fetch(config.indexMessageId);
                        await msg.edit({ embeds: [embed] });
                        this.totalUpdated++;
                        logger.publisher('index-tension', `Index mis à jour (${config.guildId})`);
                        return;
                    } catch (e) {
                        logger.debug('[IndexPublisher] Ancien message introuvable — création');
                    }
                }

                // Créer un nouveau message
                const msg = await channel.send({ embeds: [embed] });
                await msg.pin().catch(() => { });
                config.indexMessageId = msg.id;
                await config.save();
                this.totalUpdated++;
                logger.publisher('index-tension', `Index créé (${config.guildId})`);

            } catch (err) {
                logger.error(`[IndexPublisher] Erreur channel ${channelId} :`, err.message);
            }
        }, 'normal', `index-${config.guildId}`);
    }

    /**
     * Retourne les statistiques
     */
    getStats() {
        return { totalUpdated: this.totalUpdated };
    }
}

module.exports = IndexPublisher;
