// src/generators/MapGenerator.js
// Génère une carte SVG dark mode avec zones de chaleur par pays
// Fallback : SVG direct si node-canvas non disponible

'use strict';

const path = require('path');
const fs = require('fs');
const logger = require('../utils/logger');

class MapGenerator {
    constructor() {
        this.canvasAvailable = false;
        this.sharpAvailable = false;
        this._checkDependencies();
        this.outputDir = path.join(process.cwd(), 'temp');
        if (!fs.existsSync(this.outputDir)) {
            fs.mkdirSync(this.outputDir, { recursive: true });
        }
    }

    /**
     * Vérifie la disponibilité de node-canvas et sharp
     * @private
     */
    _checkDependencies() {
        try {
            require('canvas');
            this.canvasAvailable = true;
            logger.debug('[MapGenerator] node-canvas disponible');
        } catch (e) {
            logger.warn('[MapGenerator] node-canvas non disponible — fallback SVG');
        }

        try {
            require('sharp');
            this.sharpAvailable = true;
            logger.debug('[MapGenerator] sharp disponible');
        } catch (e) {
            logger.debug('[MapGenerator] sharp non disponible');
        }
    }

    /**
     * Génère une carte de tension mondiale
     * @param {Array} hotZones - Zones chaudes détectées par HotZoneDetector
     * @param {object} index - Index calculé par IndexCalculator
     * @returns {Promise<string>} Chemin vers le fichier image généré
     */
    async generateWorldMap(hotZones, index) {
        try {
            if (this.canvasAvailable) {
                return await this._generateWithCanvas(hotZones, index);
            } else {
                return await this._generateSVGFallback(hotZones, index);
            }
        } catch (error) {
            logger.error('[MapGenerator] Erreur génération carte :', error.message);
            return await this._generateSVGFallback(hotZones, index);
        }
    }

    /**
     * Génère la carte avec node-canvas (premium)
     * @param {Array} hotZones
     * @param {object} index
     * @private
     */
    async _generateWithCanvas(hotZones, index) {
        const { createCanvas } = require('canvas');
        const width = 1200;
        const height = 630;
        const canvas = createCanvas(width, height);
        const ctx = canvas.getContext('2d');

        // ── Fond dark ──────────────────────────────────────────────────────────
        ctx.fillStyle = '#1a1a2e';
        ctx.fillRect(0, 0, width, height);

        // ── Titre ──────────────────────────────────────────────────────────────
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 28px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('🌍 WorldMonitor — Carte de tension mondiale', width / 2, 40);

        ctx.font = '16px Arial';
        ctx.fillStyle = '#aaaaaa';
        ctx.fillText(`Index Global : ${index?.global || 0}/100 — ${new Date().toLocaleString('fr-FR')}`, width / 2, 70);

        // ── Grille de pays (simplifié sans SVG monde) ──────────────────────────
        // On affiche les 15 zones les plus chaudes sous forme de blocs colorés
        const topZones = (hotZones || []).slice(0, 15);
        const cellWidth = 160;
        const cellHeight = 80;
        const cols = 7;
        const startX = 20;
        const startY = 100;

        topZones.forEach((zone, idx) => {
            const col = idx % cols;
            const row = Math.floor(idx / cols);
            const x = startX + col * (cellWidth + 10);
            const y = startY + row * (cellHeight + 10);

            // Couleur basée sur le heat score
            const color = this._heatScoreToColor(zone.heatScore);

            // Fond du pays
            ctx.fillStyle = color;
            ctx.beginPath();
            ctx.roundRect(x, y, cellWidth, cellHeight, 8);
            ctx.fill();

            // Texte
            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 16px Arial';
            ctx.textAlign = 'center';
            ctx.fillText(zone.emoji || '🌍', x + cellWidth / 2, y + 25);

            ctx.font = '13px Arial';
            ctx.fillText(zone.name.slice(0, 15), x + cellWidth / 2, y + 45);

            ctx.font = 'bold 14px Arial';
            ctx.fillStyle = '#ffffff';
            ctx.fillText(`${zone.heatScore}/100`, x + cellWidth / 2, y + 65);
        });

        // ── Légende ───────────────────────────────────────────────────────────
        this._drawLegend(ctx, width - 200, height - 120);

        // ── Sauvegarder ───────────────────────────────────────────────────────
        const filename = path.join(this.outputDir, `worldmap-${Date.now()}.png`);
        const buffer = canvas.toBuffer('image/png');
        fs.writeFileSync(filename, buffer);

        // Nettoyer les anciennes cartes (garder les 3 dernières)
        this._cleanOldMaps('worldmap');

        logger.debug(`[MapGenerator] Carte générée (canvas) : ${filename}`);
        return filename;
    }

    /**
     * Génère une carte SVG de fallback (sans canvas)
     * Convertie en PNG via sharp si disponible
     * @param {Array} hotZones
     * @param {object} index
     * @private
     */
    async _generateSVGFallback(hotZones, index) {
        const topZones = (hotZones || []).slice(0, 15);
        const globalScore = index?.global || 0;
        const { label, emoji } = require('./IndexCalculator').getIndexLabel(globalScore);

        const svgWidth = 1200;
        const svgHeight = 630;
        const cellW = 155;
        const cellH = 75;
        const cols = 7;

        let cellsSVG = '';
        topZones.forEach((zone, idx) => {
            const col = idx % cols;
            const row = Math.floor(idx / cols);
            const x = 20 + col * (cellW + 10);
            const y = 110 + row * (cellH + 10);
            const color = this._heatScoreToColor(zone.heatScore);

            cellsSVG += `
        <rect x="${x}" y="${y}" width="${cellW}" height="${cellH}" rx="8" fill="${color}" opacity="0.9"/>
        <text x="${x + cellW / 2}" y="${y + 22}" text-anchor="middle" fill="white" font-size="18" font-family="Arial">${zone.emoji || '🌍'}</text>
        <text x="${x + cellW / 2}" y="${y + 42}" text-anchor="middle" fill="white" font-size="12" font-family="Arial">${this._escapeXml(zone.name.slice(0, 15))}</text>
        <text x="${x + cellW / 2}" y="${y + 62}" text-anchor="middle" fill="white" font-size="13" font-weight="bold" font-family="Arial">${zone.heatScore}/100</text>`;
        });

        // Légende
        const legendItems = [
            { color: '#FF0000', label: 'Critique (80+)' },
            { color: '#FF8C00', label: 'Élevé (60+)' },
            { color: '#FFD700', label: 'Modéré (40+)' },
            { color: '#00C853', label: 'Faible (20+)' },
            { color: '#555555', label: 'Stable (<20)' },
        ];

        let legendSVG = '';
        legendItems.forEach((item, i) => {
            legendSVG += `
        <rect x="1010" y="${svgHeight - 130 + i * 22}" width="16" height="16" fill="${item.color}" rx="3"/>
        <text x="1032" y="${svgHeight - 116 + i * 22}" fill="#cccccc" font-size="12" font-family="Arial">${item.label}</text>`;
        });

        const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${svgWidth}" height="${svgHeight}" viewBox="0 0 ${svgWidth} ${svgHeight}">
  <rect width="${svgWidth}" height="${svgHeight}" fill="#1a1a2e"/>
  <text x="${svgWidth / 2}" y="40" text-anchor="middle" fill="white" font-size="24" font-weight="bold" font-family="Arial">🌍 WorldMonitor — Carte de tension mondiale</text>
  <text x="${svgWidth / 2}" y="70" text-anchor="middle" fill="#aaaaaa" font-size="15" font-family="Arial">Index Global : ${globalScore}/100 ${emoji} ${label} — ${new Date().toLocaleString('fr-FR')}</text>
  <text x="${svgWidth / 2}" y="95" text-anchor="middle" fill="#888888" font-size="13" font-family="Arial">Top 15 zones les plus actives (dernières 6h)</text>
  ${cellsSVG}
  ${legendSVG}
  <text x="1010" y="${svgHeight - 140}" fill="#aaaaaa" font-size="13" font-weight="bold" font-family="Arial">Légende</text>
</svg>`;

        const svgFilename = path.join(this.outputDir, `worldmap-${Date.now()}.svg`);
        fs.writeFileSync(svgFilename, svg, 'utf8');

        // Convertir en PNG via sharp si disponible
        if (this.sharpAvailable) {
            try {
                const sharp = require('sharp');
                const pngFilename = svgFilename.replace('.svg', '.png');
                await sharp(Buffer.from(svg)).png().toFile(pngFilename);
                fs.unlinkSync(svgFilename);
                this._cleanOldMaps('worldmap');
                logger.debug(`[MapGenerator] Carte générée (sharp) : ${pngFilename}`);
                return pngFilename;
            } catch (sharpErr) {
                logger.debug('[MapGenerator] Sharp KO, retour SVG :', sharpErr.message);
            }
        }

        this._cleanOldMaps('worldmap');
        logger.debug(`[MapGenerator] Carte SVG générée : ${svgFilename}`);
        return svgFilename;
    }

    /**
     * Convertit un heat score en couleur hexadécimale
     * @param {number} score
     * @returns {string}
     * @private
     */
    _heatScoreToColor(score) {
        if (score >= 80) return '#CC0000';
        if (score >= 60) return '#CC5500';
        if (score >= 40) return '#AAAA00';
        if (score >= 20) return '#006600';
        return '#333355';
    }

    /**
     * Dessine la légende (canvas)
     * @private
     */
    _drawLegend(ctx, x, y) {
        const items = [
            { color: '#CC0000', label: 'Critique (80+)' },
            { color: '#CC5500', label: 'Élevé (60+)' },
            { color: '#AAAA00', label: 'Modéré (40+)' },
            { color: '#006600', label: 'Faible (20+)' },
            { color: '#333355', label: 'Stable (<20)' },
        ];

        ctx.fillStyle = '#888888';
        ctx.font = 'bold 14px Arial';
        ctx.textAlign = 'left';
        ctx.fillText('Légende', x, y);

        items.forEach((item, i) => {
            ctx.fillStyle = item.color;
            ctx.fillRect(x, y + 15 + i * 22, 16, 16);
            ctx.fillStyle = '#cccccc';
            ctx.font = '13px Arial';
            ctx.fillText(item.label, x + 22, y + 27 + i * 22);
        });
    }

    /**
     * Nettoie les anciennes cartes générées
     * @param {string} prefix
     * @private
     */
    _cleanOldMaps(prefix) {
        try {
            const files = fs.readdirSync(this.outputDir)
                .filter(f => f.startsWith(prefix))
                .map(f => ({ name: f, time: fs.statSync(path.join(this.outputDir, f)).mtime }))
                .sort((a, b) => b.time - a.time);

            // Garder les 3 plus récentes, supprimer les autres
            files.slice(3).forEach(f => {
                try { fs.unlinkSync(path.join(this.outputDir, f.name)); } catch (e) { /* ignore */ }
            });
        } catch (e) { /* ignore */ }
    }

    /**
     * Échappe les caractères XML dans SVG
     * @private
     */
    _escapeXml(str) {
        return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }
}

module.exports = MapGenerator;
