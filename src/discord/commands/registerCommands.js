// src/discord/commands/registerCommands.js
// Enregistre toutes les commandes slash auprès de Discord (REST API)
// Appelé au démarrage et via npm run register

'use strict';

require('dotenv').config();
const { REST, Routes } = require('discord.js');
const logger = require('../../utils/logger');
const path = require('path');
const fs = require('fs');

/**
 * Collecte tous les fichiers de commandes depuis le dossier commands/
 * @returns {Array} Liste des définitions de commandes (JSON)
 */
function loadCommandDefinitions() {
    const commandsPath = path.join(__dirname);
    const commandFiles = fs.readdirSync(commandsPath)
        .filter(f => f.endsWith('.js') && f !== 'registerCommands.js');

    const commands = [];
    for (const file of commandFiles) {
        try {
            const command = require(path.join(commandsPath, file));
            if (command.data) {
                commands.push(command.data.toJSON());
                logger.debug(`[Register] Commande chargée : /${command.data.name}`);
            }
        } catch (err) {
            logger.error(`[Register] Erreur chargement ${file} :`, err.message);
        }
    }
    return commands;
}

/**
 * Enregistre les commandes slash auprès de Discord
 * @param {string} [guildId] - Si fourni, enregistrement sur un guild spécifique (dev)
 */
async function registerCommands(guildId = null) {
    const token = process.env.DISCORD_TOKEN;
    const clientId = process.env.CLIENT_ID;

    if (!token || !clientId) {
        throw new Error('DISCORD_TOKEN ou CLIENT_ID manquant dans .env');
    }

    const commands = loadCommandDefinitions();
    logger.info(`[Register] Enregistrement de ${commands.length} commandes slash...`);

    const rest = new REST({ version: '10' }).setToken(token);

    try {
        let route;
        if (guildId) {
            // Guild-specific (instané en dev)
            route = Routes.applicationGuildCommands(clientId, guildId);
            logger.info(`[Register] Mode guild : ${guildId}`);
        } else {
            // Global (propagation ~1h)
            route = Routes.applicationCommands(clientId);
            logger.info('[Register] Mode global');
        }

        const result = await rest.put(route, { body: commands });
        logger.info(`[Register] ✅ ${result.length} commandes enregistrées avec succès`);
        return result;

    } catch (error) {
        logger.error('[Register] ❌ Erreur enregistrement :', error.message);
        throw error;
    }
}

// Exécution directe (npm run register)
if (require.main === module) {
    const guildId = process.argv[2] || process.env.DEV_GUILD_ID || null;
    registerCommands(guildId)
        .then(() => process.exit(0))
        .catch(err => {
            console.error(err);
            process.exit(1);
        });
}

module.exports = registerCommands;
