// src/utils/logger.js
// Logger centralisé Winston avec rotation de fichiers et affichage coloré console

'use strict';

const { createLogger, format, transports } = require('winston');
const path = require('path');
const fs = require('fs');

// Créer le dossier logs s'il n'existe pas
const logsDir = path.join(process.cwd(), 'logs');
if (!fs.existsSync(logsDir)) {
    fs.mkdirSync(logsDir, { recursive: true });
}

// ─── Format personnalisé console (coloré) ────────────────────────────────────
const consoleFormat = format.combine(
    format.timestamp({ format: 'HH:mm:ss' }),
    format.colorize({ all: true }),
    format.printf(({ timestamp, level, message, ...meta }) => {
        const metaStr = Object.keys(meta).length ? ` ${JSON.stringify(meta)}` : '';
        return `[${timestamp}] ${level}: ${message}${metaStr}`;
    })
);

// ─── Format fichier (JSON lisible) ───────────────────────────────────────────
const fileFormat = format.combine(
    format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    format.errors({ stack: true }),
    format.json()
);

// ─── Création du logger ───────────────────────────────────────────────────────
const logger = createLogger({
    level: process.env.LOG_LEVEL || 'info',
    defaultMeta: { service: 'WorldMonitor' },
    transports: [
        // Console : toujours actif
        new transports.Console({
            format: consoleFormat,
            handleExceptions: true,
        }),
        // Fichier combiné : info + warnings + errors
        new transports.File({
            filename: path.join(logsDir, 'combined.log'),
            format: fileFormat,
            maxsize: 10 * 1024 * 1024,  // 10 Mo
            maxFiles: 5,
            tailable: true,
        }),
        // Fichier erreurs uniquement
        new transports.File({
            filename: path.join(logsDir, 'error.log'),
            level: 'error',
            format: fileFormat,
            maxsize: 5 * 1024 * 1024,   // 5 Mo
            maxFiles: 3,
        }),
    ],
    exitOnError: false,
});

// ─── Méthode utilitaire pour les news ────────────────────────────────────────
logger.news = (message, meta = {}) => {
    logger.info(`[NEWS] ${message}`, meta);
};

logger.collector = (sourceName, message, meta = {}) => {
    logger.debug(`[COLLECTOR:${sourceName}] ${message}`, meta);
};

logger.publisher = (channelName, message, meta = {}) => {
    logger.debug(`[PUBLISHER:${channelName}] ${message}`, meta);
};

module.exports = logger;
