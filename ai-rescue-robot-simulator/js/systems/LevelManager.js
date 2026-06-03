/**
 * LevelManager.js — Level configuration and progression
 */
import { LEVELS } from '../utils/Constants.js';

export class LevelManager {
    constructor(storageManager) {
        this.storage = storageManager;
        this.currentLevel = 0;  // 0-indexed
        this.unlockedLevels = this.storage.get('unlockedLevels', [0]);
        this.levelStars = this.storage.get('levelStars', {});
    }

    /** Get current level config */
    getCurrentConfig() {
        return LEVELS[this.currentLevel];
    }

    /** Get config for a specific level */
    getConfig(levelIndex) {
        return LEVELS[levelIndex] || null;
    }

    /** Get all levels with unlock status */
    getAllLevels() {
        return LEVELS.map((level, i) => ({
            ...level,
            index: i,
            unlocked: this.unlockedLevels.includes(i),
            stars: this.levelStars[i] || 0
        }));
    }

    /** Set current level */
    setLevel(index) {
        if (index >= 0 && index < LEVELS.length) {
            this.currentLevel = index;
        }
    }

    /** Unlock the next level */
    unlockNext() {
        const next = this.currentLevel + 1;
        if (next < LEVELS.length && !this.unlockedLevels.includes(next)) {
            this.unlockedLevels.push(next);
            this.storage.set('unlockedLevels', this.unlockedLevels);
        }
    }

    /** Set star rating for current level */
    setStars(stars) {
        const current = this.levelStars[this.currentLevel] || 0;
        if (stars > current) {
            this.levelStars[this.currentLevel] = stars;
            this.storage.set('levelStars', this.levelStars);
        }
    }

    /** Calculate stars based on score */
    calculateStars(score) {
        const config = this.getCurrentConfig();
        if (!config) return 0;
        const thresholds = config.starThresholds;
        if (score >= thresholds[2]) return 3;
        if (score >= thresholds[1]) return 2;
        if (score >= thresholds[0]) return 1;
        return 0;
    }

    /** Check if there's a next level */
    hasNextLevel() {
        return this.currentLevel + 1 < LEVELS.length;
    }

    /** Advance to next level */
    nextLevel() {
        if (this.hasNextLevel()) {
            this.currentLevel++;
            return true;
        }
        return false;
    }

    /** Get total level count */
    get totalLevels() {
        return LEVELS.length;
    }
}
