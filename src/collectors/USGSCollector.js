// src/collectors/USGSCollector.js
// Collecteur séismes USGS — API GeoJSON en temps réel
// Détecte les séismes significatifs (M5.0+) et génère des alertes

'use strict';

const axios = require('axios');
const logger = require('../utils/logger');

// API USGS GeoJSON — séismes de la semaine significatifs
const USGS_URL = 'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/significant_week.geojson';
// Séismes M4.5+ en temps réel (plus fréquent)
const USGS_M45_URL = 'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/4.5_day.geojson';

class USGSCollector {
    /**
     * @param {Function} onArticle - Callback dès qu'un séisme est détecté
     */
    constructor(onArticle) {
        this.onArticle = onArticle;
        this.seenIds = new Set(); // IDs déjà traités
        this.totalFetched = 0;
    }

    /**
     * Poll l'API USGS et détecte les nouveaux séismes
     */
    async poll() {
        try {
            // Récupérer à la fois les séismes significatifs et M4.5+
            const [significant, recent] = await Promise.allSettled([
                this._fetchGeoJSON(USGS_URL),
                this._fetchGeoJSON(USGS_M45_URL),
            ]);

            // Combiner et dédoublonner
            const allFeatures = new Map();

            if (significant.status === 'fulfilled' && significant.value?.features) {
                for (const f of significant.value.features) {
                    allFeatures.set(f.id, f);
                }
            }

            if (recent.status === 'fulfilled' && recent.value?.features) {
                for (const f of recent.value.features) {
                    // N'ajouter le M4.5+ que si M5.5+ (pour éviter le spam)
                    const mag = f.properties?.mag || 0;
                    if (mag >= 5.5) {
                        allFeatures.set(f.id, f);
                    }
                }
            }

            // Traiter les nouveaux séismes
            for (const [id, feature] of allFeatures) {
                if (this.seenIds.has(id)) continue;
                this.seenIds.add(id);

                // Limiter la mémoire
                if (this.seenIds.size > 1000) {
                    const first = this.seenIds.values().next().value;
                    this.seenIds.delete(first);
                }

                this.totalFetched++;
                const article = this._normalizeEarthquake(feature);

                try {
                    await this.onArticle(article);
                } catch (err) {
                    logger.error(`[USGS] Erreur callback séisme ${id} :`, err.message);
                }
            }

        } catch (error) {
            logger.error('[USGS] Erreur polling :', error.message);
        }
    }

    /**
     * Récupère le GeoJSON depuis l'API USGS
     * @param {string} url
     * @private
     */
    async _fetchGeoJSON(url) {
        const response = await axios.get(url, {
            timeout: 15000,
            headers: { 'Accept': 'application/json' },
        });
        return response.data;
    }

    /**
     * Normalise un feature USGS GeoJSON en article standard
     * @param {object} feature
     * @private
     */
    _normalizeEarthquake(feature) {
        const props = feature.properties || {};
        const coords = feature.geometry?.coordinates || [0, 0, 0];

        const magnitude = props.mag || 0;
        const place = props.place || 'Localisation inconnue';
        const time = props.time ? new Date(props.time) : new Date();
        const depth = coords[2] || 0;
        const lon = coords[0] || 0;
        const lat = coords[1] || 0;

        // Calculer la sévérité basée sur la magnitude
        let severity = 'info';
        let severityScore = 0;

        if (magnitude >= 8.0) { severity = 'critical'; severityScore = 95; }
        else if (magnitude >= 7.0) { severity = 'critical'; severityScore = 85; }
        else if (magnitude >= 6.5) { severity = 'high'; severityScore = 75; }
        else if (magnitude >= 6.0) { severity = 'high'; severityScore = 65; }
        else if (magnitude >= 5.5) { severity = 'medium'; severityScore = 50; }
        else if (magnitude >= 5.0) { severity = 'medium'; severityScore = 40; }
        else { severity = 'low'; severityScore = 20; }

        // Augmenter la sévérité si peu profond (risque tsunami)
        if (depth < 70 && magnitude >= 7.0) {
            severity = 'critical';
            severityScore = Math.min(100, severityScore + 10);
        }

        const title = `🌍 Séisme M${magnitude.toFixed(1)} — ${place}`;
        const description = `Magnitude ${magnitude.toFixed(1)} à ${Math.round(depth)} km de profondeur. Coordonnées : ${lat.toFixed(2)}°N, ${lon.toFixed(2)}°E. ${props.alert ? `Alerte USGS : ${props.alert.toUpperCase()}` : ''}`;

        return {
            title,
            description,
            url: props.url || `https://earthquake.usgs.gov/earthquakes/eventpage/${feature.id}`,
            imageUrl: null,
            sourceName: 'USGS Earthquakes',
            sourceUrl: 'https://earthquake.usgs.gov',
            sourceReliability: 10,
            sourceLang: 'en',
            category: 'disasters',
            severity,
            severityScore,
            publishedAt: time,
            collectedAt: new Date(),
            meta: {
                magnitude,
                depth,
                lat,
                lon,
                place,
                alert: props.alert,
                usgsId: feature.id,
                tsunamiRisk: depth < 70 && magnitude >= 7.5,
            },
        };
    }
}

module.exports = USGSCollector;
