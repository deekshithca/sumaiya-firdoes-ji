/**
 * StorageManager.js — localStorage wrapper with JSON serialization
 */

export class StorageManager {
    constructor() {
        this.prefix = 'ai_rescue_';
        this.available = this._checkAvailability();
    }

    _checkAvailability() {
        try {
            const key = '__test__';
            localStorage.setItem(key, '1');
            localStorage.removeItem(key);
            return true;
        } catch {
            return false;
        }
    }

    /** Get a stored value, or default if not found */
    get(key, defaultVal = null) {
        if (!this.available) return defaultVal;
        try {
            const raw = localStorage.getItem(this.prefix + key);
            if (raw === null) return defaultVal;
            return JSON.parse(raw);
        } catch {
            return defaultVal;
        }
    }

    /** Set a value */
    set(key, value) {
        if (!this.available) return;
        try {
            localStorage.setItem(this.prefix + key, JSON.stringify(value));
        } catch (e) {
            console.warn('Storage write failed:', e);
        }
    }

    /** Remove a key */
    remove(key) {
        if (!this.available) return;
        localStorage.removeItem(this.prefix + key);
    }

    /** Get high score for a level */
    getHighScore(levelId) {
        const scores = this.get('highScores', {});
        return scores[levelId] || 0;
    }

    /** Save high score (only if higher) */
    saveHighScore(levelId, score) {
        const scores = this.get('highScores', {});
        if (score > (scores[levelId] || 0)) {
            scores[levelId] = score;
            this.set('highScores', scores);
            return true; // New high score
        }
        return false;
    }

    /** Get best time for a level */
    getBestTime(levelId) {
        const times = this.get('bestTimes', {});
        return times[levelId] || null;
    }

    /** Save best time (only if faster) */
    saveBestTime(levelId, time) {
        const times = this.get('bestTimes', {});
        if (!times[levelId] || time < times[levelId]) {
            times[levelId] = time;
            this.set('bestTimes', times);
        }
    }

    /** Record algorithm performance data */
    saveAlgorithmStats(algo, data) {
        const stats = this.get('algoStats', {});
        if (!stats[algo]) {
            stats[algo] = [];
        }
        stats[algo].push({
            ...data,
            timestamp: Date.now()
        });
        // Keep last 50 entries per algorithm
        if (stats[algo].length > 50) {
            stats[algo] = stats[algo].slice(-50);
        }
        this.set('algoStats', stats);
    }

    /** Get algorithm stats */
    getAlgorithmStats() {
        return this.get('algoStats', {});
    }

    /** Get settings */
    getSettings() {
        return this.get('settings', {
            masterVolume: 50,
            musicVolume: 30,
            sfxVolume: 60,
            aiSpeed: 50,
            quality: 'medium',
            showMinimap: true
        });
    }

    /** Save settings */
    saveSettings(settings) {
        this.set('settings', settings);
    }

    /** Clear all game data */
    clearAll() {
        if (!this.available) return;
        const keys = [];
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key.startsWith(this.prefix)) {
                keys.push(key);
            }
        }
        keys.forEach(k => localStorage.removeItem(k));
    }
}
