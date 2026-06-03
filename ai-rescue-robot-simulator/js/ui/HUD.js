/**
 * HUD.js — In-game heads-up display updates
 */
import { formatNumber, formatTime } from '../utils/Helpers.js';
import { TILE_SIZE, CELL, COLORS } from '../utils/Constants.js';

export class HUD {
    constructor() {
        this.timerEl = document.getElementById('hud-timer-value');
        this.timerContainer = document.getElementById('hud-timer');
        this.scoreEl = document.getElementById('hud-score-value');
        this.survivorsEl = document.getElementById('hud-survivors-value');
        this.levelEl = document.getElementById('hud-level-value');
        this.minimapCanvas = document.getElementById('minimap-canvas');
        this.minimapCtx = this.minimapCanvas ? this.minimapCanvas.getContext('2d') : null;
    }

    /** Update timer display */
    updateTimer(formatted, isUrgent) {
        if (this.timerEl) this.timerEl.textContent = formatted;
        if (this.timerContainer) {
            this.timerContainer.classList.toggle('urgent', isUrgent);
        }
    }

    /** Update score display */
    updateScore(score) {
        if (this.scoreEl) this.scoreEl.textContent = formatNumber(score);
    }

    /** Update survivors display */
    updateSurvivors(rescued, total) {
        if (this.survivorsEl) this.survivorsEl.textContent = `${rescued} / ${total}`;
    }

    /** Update level badge */
    updateLevel(levelName) {
        if (this.levelEl) this.levelEl.textContent = levelName;
    }

    /** Draw minimap */
    drawMinimap(grid, robotPos, survivorPositions, rescuedSet) {
        if (!this.minimapCtx || !grid) return;

        const ctx = this.minimapCtx;
        const canvas = this.minimapCanvas;
        const w = canvas.width;
        const h = canvas.height;
        const cellW = w / grid.width;
        const cellH = h / grid.height;

        ctx.fillStyle = '#f0f4f8';
        ctx.fillRect(0, 0, w, h);

        for (let y = 0; y < grid.height; y++) {
            for (let x = 0; x < grid.width; x++) {
                const cell = grid.get(x, y);
                let color = null;

                switch (cell) {
                    case CELL.ROAD:
                    case CELL.EMPTY:
                        color = '#e1e8f0';
                        break;
                    case CELL.BUILDING:
                        color = '#cbd5e1';
                        break;
                    case CELL.RUBBLE:
                        color = '#d6d3d1';
                        break;
                    case CELL.TREE:
                        color = '#bbf7d0';
                        break;
                    case CELL.HAZARD:
                        color = '#fecaca';
                        break;
                    case CELL.SURVIVOR:
                        const key = `${x},${y}`;
                        color = rescuedSet.has(key) ? '#e1e8f0' : '#f57c00';
                        break;
                }

                if (color) {
                    ctx.fillStyle = color;
                    ctx.fillRect(x * cellW, y * cellH, cellW + 0.5, cellH + 0.5);
                }
            }
        }

        // Draw robot position
        if (robotPos) {
            ctx.fillStyle = '#007bb5';
            ctx.shadowColor = '#007bb5';
            ctx.shadowBlur = 4;
            ctx.beginPath();
            ctx.arc(
                robotPos.x * cellW + cellW / 2,
                robotPos.y * cellH + cellH / 2,
                Math.max(2, cellW),
                0, Math.PI * 2
            );
            ctx.fill();
            ctx.shadowBlur = 0;
        }
    }

    /** Show rescue notification */
    showRescueNotification(count, total) {
        // Pulse the survivors display
        if (this.survivorsEl) {
            this.survivorsEl.style.transform = 'scale(1.3)';
            this.survivorsEl.style.color = '#00ff88';
            setTimeout(() => {
                this.survivorsEl.style.transform = 'scale(1)';
                this.survivorsEl.style.color = '';
            }, 400);
        }
    }
}
