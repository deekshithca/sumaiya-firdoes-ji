/**
 * ScoreManager.js — Scoring logic with bonuses and penalties
 */
import { SCORE } from '../utils/Constants.js';

export class ScoreManager {
    constructor() {
        this.score = 0;
        this.survivorsRescued = 0;
        this.totalSurvivors = 0;
        this.collisions = 0;
        this.wastedMoves = 0;
        this.breakdown = [];
    }

    /** Reset score for a new level */
    reset(totalSurvivors) {
        this.score = 0;
        this.survivorsRescued = 0;
        this.totalSurvivors = totalSurvivors;
        this.collisions = 0;
        this.wastedMoves = 0;
        this.breakdown = [];
    }

    /** Add points for rescuing a survivor */
    addRescue() {
        this.survivorsRescued++;
        this.score += SCORE.SURVIVOR_RESCUED;
        this.breakdown.push({ label: 'Survivor Rescued', points: SCORE.SURVIVOR_RESCUED });
    }

    /** Add time bonus at end of level */
    addTimeBonus(remainingSeconds) {
        const bonus = Math.floor(remainingSeconds * SCORE.TIME_BONUS_PER_SECOND);
        this.score += bonus;
        this.breakdown.push({ label: 'Time Bonus', points: bonus });
    }

    /** Add path efficiency bonus */
    addPathEfficiency(optimalPath, actualMoves) {
        if (actualMoves <= 0) return;
        const ratio = optimalPath / actualMoves;
        if (ratio > 0.7) {
            const bonus = Math.floor(SCORE.PATH_EFFICIENCY_BONUS * ratio);
            this.score += bonus;
            this.breakdown.push({ label: 'Path Efficiency', points: bonus });
        }
    }

    /** Add bonus for fewer explored nodes */
    addFewNodesBonus(nodesExplored, gridSize) {
        const maxExpected = gridSize * gridSize * 0.5;
        if (nodesExplored < maxExpected) {
            const ratio = 1 - (nodesExplored / maxExpected);
            const bonus = Math.floor(SCORE.FEW_NODES_BONUS * ratio);
            this.score += bonus;
            this.breakdown.push({ label: 'Efficient Search', points: bonus });
        }
    }

    /** Deduct for collision */
    addCollision() {
        this.collisions++;
        this.score += SCORE.COLLISION_PENALTY;
        this.score = Math.max(0, this.score);
    }

    /** Deduct for wasted movement */
    addWastedMove() {
        this.wastedMoves++;
        this.score += SCORE.WASTED_MOVE_PENALTY;
        this.score = Math.max(0, this.score);
    }

    /** Get current score */
    getScore() {
        return Math.max(0, this.score);
    }

    /** Get rescue progress string */
    getProgress() {
        return `${this.survivorsRescued} / ${this.totalSurvivors}`;
    }

    /** Check if all survivors are rescued */
    isComplete() {
        return this.survivorsRescued >= this.totalSurvivors;
    }

    /** Get final summary */
    getSummary() {
        return {
            score: this.getScore(),
            survivorsRescued: this.survivorsRescued,
            totalSurvivors: this.totalSurvivors,
            collisions: this.collisions,
            wastedMoves: this.wastedMoves,
            breakdown: this.breakdown
        };
    }
}
