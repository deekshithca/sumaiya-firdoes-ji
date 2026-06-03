/**
 * UIManager.js — Screen management and DOM event binding
 */
import { ALGORITHM_INFO, ALGORITHM } from '../utils/Constants.js';
import { formatNumber } from '../utils/Helpers.js';

export class UIManager {
    constructor(game) {
        this.game = game;
        this.screens = {
            loading: document.getElementById('loading-screen'),
            menu: document.getElementById('main-menu'),
            levelSelect: document.getElementById('level-select-screen'),
            settings: document.getElementById('settings-screen'),
            analytics: document.getElementById('analytics-screen'),
            pause: document.getElementById('pause-menu'),
            gameOver: document.getElementById('gameover-screen'),
            victory: document.getElementById('victory-screen')
        };
        this.hud = document.getElementById('game-hud');
        this.activeScreen = 'loading';
        this._previousScreen = 'menu';

        this._bindEvents();
        this._initMenuParticles();
    }

    /** Show a screen, hide all others */
    showScreen(name) {
        this._previousScreen = this.activeScreen;
        this.activeScreen = name;

        for (const [key, el] of Object.entries(this.screens)) {
            if (el) el.classList.toggle('active', key === name);
        }

        // Show/hide HUD
        if (this.hud) {
            this.hud.classList.toggle('hidden', name !== null);
        }
    }

    /** Show HUD (game screen) */
    showHUD() {
        for (const el of Object.values(this.screens)) {
            if (el) el.classList.remove('active');
        }
        if (this.hud) this.hud.classList.remove('hidden');
        this.activeScreen = null;
    }

    /** Hide HUD */
    hideHUD() {
        if (this.hud) this.hud.classList.add('hidden');
    }

    /** Show loading progress */
    setLoadingProgress(percent, text) {
        const bar = document.getElementById('loading-bar');
        const txt = document.getElementById('loading-text');
        if (bar) bar.style.width = `${percent}%`;
        if (txt) txt.textContent = text;
    }

    /** Build level select grid */
    buildLevelGrid(levels, onSelect) {
        const grid = document.getElementById('level-grid');
        if (!grid) return;
        grid.innerHTML = '';

        levels.forEach(level => {
            const card = document.createElement('div');
            card.className = `level-card ${level.unlocked ? '' : 'locked'}`;
            card.innerHTML = `
                <div class="level-number">${level.id}</div>
                <div class="level-name">${level.name}</div>
                <div class="level-desc">${level.description}</div>
                <div class="level-stars">
                    ${[1, 2, 3].map(s =>
                        `<span class="${s <= level.stars ? 'earned' : ''}">★</span>`
                    ).join('')}
                </div>
            `;
            if (level.unlocked) {
                card.addEventListener('click', () => {
                    this.game.audio.playClick();
                    onSelect(level.index);
                });
            }
            grid.appendChild(card);
        });
    }

    /** Show victory screen with results */
    showVictory(data) {
        // Stars
        const starsEl = document.getElementById('victory-stars');
        if (starsEl) {
            const stars = starsEl.querySelectorAll('.star');
            stars.forEach((s, i) => {
                s.classList.remove('active');
                if (i < data.stars) {
                    setTimeout(() => s.classList.add('active'), 300 + i * 400);
                }
            });
        }

        // Stats
        this._setInner('vic-survivors', data.survivorsProgress);
        this._setInner('vic-time', data.timeRemaining);
        this._setInner('vic-score', formatNumber(data.score));
        this._setInner('vic-algorithm', data.algorithmName);
        this._setInner('vic-nodes', formatNumber(data.nodesExplored));
        this._setInner('vic-efficiency', data.efficiency + '%');

        // Next level button
        const nextBtn = document.getElementById('btn-next-level');
        if (nextBtn) {
            nextBtn.style.display = data.hasNextLevel ? 'flex' : 'none';
        }

        this.showScreen('victory');
    }

    /** Show game over screen */
    showGameOver(data) {
        this._setInner('gameover-reason', data.reason);
        this._setInner('go-survivors', data.survivorsProgress);
        this._setInner('go-score', formatNumber(data.score));
        this._setInner('go-algorithm', data.algorithmName);
        this.showScreen('gameOver');
    }

    /** Show toast notification */
    showToast(message, type = 'info', icon = '💡') {
        const container = document.getElementById('toast-container');
        if (!container) return;

        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.innerHTML = `
            <span class="toast-icon">${icon}</span>
            <span class="toast-message">${message}</span>
        `;
        container.appendChild(toast);

        setTimeout(() => {
            if (toast.parentNode) toast.remove();
        }, 3000);
    }

    _setInner(id, text) {
        const el = document.getElementById(id);
        if (el) el.textContent = text;
    }

    _bindEvents() {
        const g = this.game;

        // Main menu
        this._on('btn-play', 'click', () => { g.audio.playClick(); g.startGame(); });
        this._on('btn-level-select', 'click', () => { g.audio.playClick(); g.showLevelSelect(); });
        this._on('btn-analytics', 'click', () => { g.audio.playClick(); g.showAnalytics(); });
        this._on('btn-settings-menu', 'click', () => { g.audio.playClick(); this.showScreen('settings'); });

        // Back buttons
        this._on('btn-back-levels', 'click', () => { g.audio.playClick(); this.showScreen('menu'); });
        this._on('btn-back-settings', 'click', () => {
            g.audio.playClick();
            this.showScreen(this._previousScreen === 'pause' ? 'pause' : 'menu');
        });
        this._on('btn-back-analytics', 'click', () => { g.audio.playClick(); this.showScreen('menu'); });

        // Pause
        this._on('btn-pause', 'click', () => { g.audio.playClick(); g.pauseGame(); });
        this._on('btn-resume', 'click', () => { g.audio.playClick(); g.resumeGame(); });
        this._on('btn-restart', 'click', () => { g.audio.playClick(); g.restartLevel(); });
        this._on('btn-settings-pause', 'click', () => {
            g.audio.playClick();
            this._previousScreen = 'pause';
            this.showScreen('settings');
        });
        this._on('btn-quit', 'click', () => { g.audio.playClick(); g.quitToMenu(); });

        // Game Over
        this._on('btn-retry', 'click', () => { g.audio.playClick(); g.restartLevel(); });
        this._on('btn-menu-go', 'click', () => { g.audio.playClick(); g.quitToMenu(); });

        // Victory
        this._on('btn-next-level', 'click', () => { g.audio.playClick(); g.nextLevel(); });
        this._on('btn-replay', 'click', () => { g.audio.playClick(); g.restartLevel(); });
        this._on('btn-menu-vic', 'click', () => { g.audio.playClick(); g.quitToMenu(); });

        // Algorithm selector
        document.querySelectorAll('.algo-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                g.audio.playClick();
                document.querySelectorAll('.algo-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                g.setAlgorithm(btn.dataset.algo);
            });
        });

        // AI / Manual controls
        this._on('btn-run-ai', 'click', () => { g.audio.playClick(); g.runAI(); });
        this._on('btn-manual', 'click', () => { g.audio.playClick(); g.setManualMode(); });

        // Mobile buttons
        this._on('touch-ai', 'click', () => { g.audio.playClick(); g.runAI(); });
        this._on('touch-pause', 'click', () => { g.audio.playClick(); g.pauseGame(); });

        // Educational panel toggle
        this._on('edu-toggle', 'click', () => {
            const panel = document.getElementById('edu-panel');
            if (panel) panel.classList.toggle('collapsed');
        });

        // Settings sliders
        this._onInput('setting-master-vol', (v) => {
            this._setInner('val-master-vol', v + '%');
            g.audio.setMasterVolume(v / 100);
        });
        this._onInput('setting-music-vol', (v) => {
            this._setInner('val-music-vol', v + '%');
            g.audio.setMusicVolume(v / 100);
        });
        this._onInput('setting-sfx-vol', (v) => {
            this._setInner('val-sfx-vol', v + '%');
            g.audio.setSfxVolume(v / 100);
        });
        this._onInput('setting-ai-speed', (v) => {
            this._setInner('val-ai-speed', v + 'ms');
            if (g.visualizer) g.visualizer.setStepDelay(parseInt(v));
        });

        const qualitySelect = document.getElementById('setting-quality');
        if (qualitySelect) {
            qualitySelect.addEventListener('change', () => {
                g.engine.setQuality(qualitySelect.value);
            });
        }

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.code === 'Escape') {
                if (this.activeScreen === null) {
                    g.pauseGame();
                } else if (this.activeScreen === 'pause') {
                    g.resumeGame();
                }
            }
        });
    }

    _on(id, event, fn) {
        const el = document.getElementById(id);
        if (el) el.addEventListener(event, fn);
    }

    _onInput(id, fn) {
        const el = document.getElementById(id);
        if (el) el.addEventListener('input', () => fn(el.value));
    }

    /** Animated particles on menu background */
    _initMenuParticles() {
        const container = document.getElementById('menu-particles');
        if (!container) return;

        for (let i = 0; i < 30; i++) {
            const dot = document.createElement('div');
            dot.style.cssText = `
                position: absolute;
                width: ${2 + Math.random() * 3}px;
                height: ${2 + Math.random() * 3}px;
                background: rgba(0, 240, 255, ${0.1 + Math.random() * 0.3});
                border-radius: 50%;
                left: ${Math.random() * 100}%;
                top: ${Math.random() * 100}%;
                animation: float ${3 + Math.random() * 4}s ease-in-out infinite;
                animation-delay: ${Math.random() * 3}s;
            `;
            container.appendChild(dot);
        }
    }
}
