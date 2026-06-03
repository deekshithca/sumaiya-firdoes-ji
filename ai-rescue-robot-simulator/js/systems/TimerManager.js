/**
 * TimerManager.js — Countdown timer with urgency effects
 */
import { formatTime } from '../utils/Helpers.js';

export class TimerManager {
    constructor() {
        this.totalTime = 0;
        this.remainingTime = 0;
        this.isRunning = false;
        this.onExpire = null;
        this.onTick = null;
    }

    /** Start the timer */
    start(seconds, onExpire, onTick) {
        this.totalTime = seconds;
        this.remainingTime = seconds;
        this.isRunning = true;
        this.onExpire = onExpire;
        this.onTick = onTick;
    }

    /** Pause the timer */
    pause() {
        this.isRunning = false;
    }

    /** Resume the timer */
    resume() {
        this.isRunning = true;
    }

    /** Update timer each frame */
    update(dt) {
        if (!this.isRunning || this.remainingTime <= 0) return;

        this.remainingTime -= dt;

        if (this.onTick) {
            this.onTick(this.remainingTime, this.totalTime);
        }

        if (this.remainingTime <= 0) {
            this.remainingTime = 0;
            this.isRunning = false;
            if (this.onExpire) this.onExpire();
        }
    }

    /** Get formatted time string */
    getFormatted() {
        return formatTime(Math.max(0, this.remainingTime));
    }

    /** Get remaining seconds */
    getRemaining() {
        return Math.max(0, this.remainingTime);
    }

    /** Check if time is critically low (< 20% remaining) */
    isUrgent() {
        return this.remainingTime < this.totalTime * 0.2;
    }

    /** Reset timer */
    reset() {
        this.isRunning = false;
        this.remainingTime = 0;
        this.totalTime = 0;
    }
}
