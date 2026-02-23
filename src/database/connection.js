// src/database/connection.js
// Connexion MongoDB Atlas avec reconnexion automatique et gestion d'erreurs

'use strict';

const mongoose = require('mongoose');
const logger = require('../utils/logger');

let isConnected = false;

/**
 * Établit la connexion à MongoDB Atlas
 * Gestion complète des erreurs et reconnexion automatique
 */
async function connectDatabase() {
    if (isConnected) {
        logger.debug('MongoDB déjà connecté');
        return;
    }

    const uri = process.env.MONGODB_URI;
    if (!uri) {
        throw new Error('MONGODB_URI manquante dans les variables d\'environnement');
    }

    // Options de connexion optimisées pour Pterodactyl
    const options = {
        maxPoolSize: 10,
        serverSelectionTimeoutMS: 10000,
        socketTimeoutMS: 45000,
        connectTimeoutMS: 10000,
        heartbeatFrequencyMS: 10000,
    };

    // Événements de connexion
    mongoose.connection.on('connected', () => {
        isConnected = true;
        logger.info('✅ MongoDB Atlas connecté');
    });

    mongoose.connection.on('error', (err) => {
        logger.error('❌ Erreur MongoDB :', err.message);
        isConnected = false;
    });

    mongoose.connection.on('disconnected', () => {
        logger.warn('⚠️ MongoDB déconnecté — reconnexion automatique...');
        isConnected = false;
        // Tentative de reconnexion après 5s
        setTimeout(() => {
            connectDatabase().catch(e => logger.error('Échec reconnexion MongoDB :', e.message));
        }, 5000);
    });

    mongoose.connection.on('reconnected', () => {
        isConnected = true;
        logger.info('✅ MongoDB reconnecté');
    });

    try {
        await mongoose.connect(uri, options);
        isConnected = true;
        logger.info(`✅ MongoDB connecté : ${mongoose.connection.host}`);
    } catch (error) {
        logger.error('❌ Impossible de se connecter à MongoDB :', error.message);
        throw error;
    }
}

/**
 * Ferme proprement la connexion MongoDB
 */
async function disconnectDatabase() {
    if (!isConnected) return;
    try {
        await mongoose.disconnect();
        isConnected = false;
        logger.info('MongoDB déconnecté proprement');
    } catch (error) {
        logger.error('Erreur fermeture MongoDB :', error.message);
    }
}

/**
 * Vérifie si la connexion est active
 * @returns {boolean}
 */
function isMongoConnected() {
    return mongoose.connection.readyState === 1;
}

module.exports = {
    connectDatabase,
    disconnectDatabase,
    isMongoConnected,
};
