/**
 * main.js — AI Rescue Robot Simulator
 * Central game controller: bootstraps all modules, manages game state
 */
import { Engine } from './game/Engine.js';
import { World } from './game/World.js';
import { Robot } from './game/Robot.js';
import { Survivor } from './game/Survivor.js';
import { Lights } from './game/Lights.js';
import { Effects } from './game/Effects.js';

import { BFS } from './ai/BFS.js';
import { DFS } from './ai/DFS.js';
import { BestFirst } from './ai/BestFirst.js';
import { AStar } from './ai/AStar.js';
import { Visualizer } from './ai/Visualizer.js';

import { InputManager } from './systems/InputManager.js';
import { LevelManager } from './systems/LevelManager.js';
import { ScoreManager } from './systems/ScoreManager.js';
import { TimerManager } from './systems/TimerManager.js';
import { AudioManager } from './systems/AudioManager.js';
import { StorageManager } from './systems/StorageManager.js';

import { UIManager } from './ui/UIManager.js';
import { HUD } from './ui/HUD.js';
import { EducationalPanel } from './ui/EducationalPanel.js';
import { Analytics } from './ui/Analytics.js';

import { STATE, ALGORITHM, ALGORITHM_INFO, TILE_SIZE } from './utils/Constants.js';
import { worldToGrid, gridToWorld, formatTime } from './utils/Helpers.js';

class Game {
    constructor() {
        this.state = STATE.MENU;
        this.currentAlgorithm = ALGORITHM.BFS;
        this.isAIMode = false;
        this.grid = null;
        this.survivors = [];
        this.rescuedSet = new Set();
        this.totalNodesExplored = 0;
        this.totalPathLength = 0;
        this.lastAIResult = null;

        // ── Init Systems ──
        this.storage = new StorageManager();
        this.audio = new AudioManager();
        this.levelManager = new LevelManager(this.storage);
        this.scoreManager = new ScoreManager();
        this.timerManager = new TimerManager();
        this.input = new InputManager();

        // ── Init Engine ──
        const canvas = document.getElementById('game-canvas');
        this.engine = new Engine(canvas);

        // ── Init Game Objects ──
        this.world = new World(this.engine.scene);
        this.robot = new Robot(this.engine.scene);
        this.lights = new Lights(this.engine.scene);
        this.effects = new Effects(this.engine.scene);
        this.visualizer = new Visualizer(this.engine.scene);

        // ── Init UI ──
        this.ui = new UIManager(this);
        this.hud = new HUD();
        this.eduPanel = new EducationalPanel();
        this.analytics = new Analytics(this.storage);

        // ── Load Settings ──
        this._applySettings();

        // ── Register Update Loop ──
        this.engine.onUpdate((dt, time) => this._update(dt, time));

        // ── Start Loading ──
        this._simulateLoading();
    }

    // ═══════════════════════════════════════════════════
    // LOADING
    // ═══════════════════════════════════════════════════
    _simulateLoading() {
        const steps = [
            { pct: 15, text: 'Loading engine...' },
            { pct: 30, text: 'Initializing renderer...' },
            { pct: 50, text: 'Generating environment...' },
            { pct: 70, text: 'Calibrating AI systems...' },
            { pct: 85, text: 'Loading search algorithms...' },
            { pct: 100, text: 'Systems ready!' }
        ];

        let i = 0;
        const next = () => {
            if (i >= steps.length) {
                setTimeout(() => {
                    this.ui.showScreen('menu');
                    this.state = STATE.MENU;
                }, 500);
                return;
            }
            this.ui.setLoadingProgress(steps[i].pct, steps[i].text);
            i++;
            setTimeout(next, 300 + Math.random() * 200);
        };
        setTimeout(next, 500);
    }

    // ═══════════════════════════════════════════════════
    // SETTINGS
    // ═══════════════════════════════════════════════════
    _applySettings() {
        const settings = this.storage.getSettings();
        this.audio.init();
        this.audio.setMasterVolume(settings.masterVolume / 100);
        this.audio.setMusicVolume(settings.musicVolume / 100);
        this.audio.setSfxVolume(settings.sfxVolume / 100);
        this.visualizer.setStepDelay(settings.aiSpeed || 50);
        this.engine.setQuality(settings.quality || 'medium');

        // Apply to UI elements
        const setVal = (id, val) => {
            const el = document.getElementById(id);
            if (el) el.value = val;
        };
        setVal('setting-master-vol', settings.masterVolume);
        setVal('setting-music-vol', settings.musicVolume);
        setVal('setting-sfx-vol', settings.sfxVolume);
        setVal('setting-ai-speed', settings.aiSpeed || 50);
        setVal('setting-quality', settings.quality || 'medium');

        const minimapChk = document.getElementById('setting-minimap');
        if (minimapChk) minimapChk.checked = settings.showMinimap !== false;
    }

    // ═══════════════════════════════════════════════════
    // GAME FLOW
    // ═══════════════════════════════════════════════════
    startGame() {
        this.audio.init();
        this._loadLevel(this.levelManager.currentLevel);
    }

    showLevelSelect() {
        const levels = this.levelManager.getAllLevels();
        this.ui.buildLevelGrid(levels, (index) => {
            this.levelManager.setLevel(index);
            this._loadLevel(index);
        });
        this.ui.showScreen('levelSelect');
    }

    showAnalytics() {
        this.analytics.drawAllCharts();
        this.ui.showScreen('analytics');
    }

    _loadLevel(levelIndex) {
        this.state = STATE.PLAYING;

        // Clear previous
        this.world.clear();
        this.lights.clear();
        this.visualizer.clear();
        this.effects.dispose();
        this.effects = new Effects(this.engine.scene);
        this.rescuedSet = new Set();
        this.totalNodesExplored = 0;
        this.totalPathLength = 0;
        this.lastAIResult = null;
        this.isAIMode = false;
        this.robot.stopPath();
        this.robot.resetStats();

        // Remove old survivors
        for (const s of this.survivors) {
            s.dispose();
        }
        this.survivors = [];

        // Generate world
        const config = this.levelManager.getCurrentConfig();
        this.grid = this.world.generate(config);

        // Add emergency lights
        this.lights.addEdgeLights(config.gridSize);

        // Place robot at start position
        this.robot.setGridPosition(this.grid.startPos.x, this.grid.startPos.y);

        // Create survivor objects
        for (const pos of this.grid.survivorPositions) {
            this.survivors.push(new Survivor(this.engine.scene, pos.x, pos.y));
        }

        // Init scoring
        this.scoreManager.reset(config.survivors);

        // Init timer
        this.timerManager.start(
            config.timeLimit,
            () => this._onTimeUp(),
            (remaining) => {
                if (remaining <= 20 && remaining > 19.5) {
                    this.audio.playWarning();
                }
            }
        );

        // Update HUD
        this.hud.updateLevel(`Level ${config.id}: ${config.name}`);
        this.hud.updateScore(0);
        this.hud.updateSurvivors(0, config.survivors);
        this.eduPanel.setAlgorithm(this.currentAlgorithm);

        // Start music
        this.audio.startMusic();

        // Show game screen
        this.ui.showHUD();
        this.ui.showToast(`Mission ${config.id}: ${config.name}`, 'info', '🎯');
    }

    pauseGame() {
        if (this.state !== STATE.PLAYING) return;
        this.state = STATE.PAUSED;
        this.timerManager.pause();
        this.input.releasePointerLock();
        this.ui.showScreen('pause');
    }

    resumeGame() {
        this.state = STATE.PLAYING;
        this.timerManager.resume();
        this.ui.showHUD();
    }

    restartLevel() {
        this._loadLevel(this.levelManager.currentLevel);
    }

    quitToMenu() {
        this.state = STATE.MENU;
        this.timerManager.reset();
        this.audio.stopMusic();
        this.input.releasePointerLock();
        this.robot.stopPath();
        this.visualizer.clear();
        this.ui.showScreen('menu');
        this.ui.hideHUD();
    }

    nextLevel() {
        if (this.levelManager.hasNextLevel()) {
            this.levelManager.nextLevel();
            this._loadLevel(this.levelManager.currentLevel);
        } else {
            this.ui.showToast('Congratulations! All missions complete!', 'success', '🏆');
            this.quitToMenu();
        }
    }

    // ═══════════════════════════════════════════════════
    // AI CONTROL
    // ═══════════════════════════════════════════════════
    setAlgorithm(algoKey) {
        this.currentAlgorithm = algoKey;
        this.eduPanel.setAlgorithm(algoKey);
        this.ui.showToast(
            `Algorithm: ${ALGORITHM_INFO[algoKey].name}`,
            'info',
            '🧠'
        );
    }

    setManualMode() {
        this.isAIMode = false;
        this.robot.stopPath();
        this.visualizer.clear();
        this.ui.showToast('Manual control activated', 'info', '🎮');
    }

    runAI() {
        if (this.state !== STATE.PLAYING) return;

        this.isAIMode = true;
        this.visualizer.clear();

        // Find nearest unrescued survivor
        const robotGrid = this.robot.getGridPosition();
        const target = this.grid.findNearestSurvivor(
            robotGrid.x, robotGrid.y, this.rescuedSet
        );

        if (!target) {
            this.ui.showToast('No survivors left to rescue!', 'warning', '⚠');
            return;
        }

        // Create algorithm instance
        let algo;
        switch (this.currentAlgorithm) {
            case ALGORITHM.BFS: algo = new BFS(this.grid); break;
            case ALGORITHM.DFS: algo = new DFS(this.grid); break;
            case ALGORITHM.BEST_FIRST: algo = new BestFirst(this.grid); break;
            case ALGORITHM.A_STAR: algo = new AStar(this.grid); break;
            default: algo = new BFS(this.grid);
        }

        // Mark start and goal on visualizer
        this.visualizer.markStart(robotGrid.x, robotGrid.y);
        this.visualizer.markGoal(target.x, target.y);

        // Run with visualization
        const generator = algo.search(robotGrid.x, robotGrid.y, target.x, target.y);

        this.ui.showToast(
            `Running ${ALGORITHM_INFO[this.currentAlgorithm].name}...`,
            'info',
            '🤖'
        );

        this.visualizer.runVisualized(
            generator,
            // On each step
            (step) => {
                if (step.type === 'explore') {
                    this.eduPanel.updateNodes(step.nodesExplored);
                }
            },
            // On complete
            (result) => {
                this.lastAIResult = result;
                this.totalNodesExplored += result.nodesExplored;

                this.eduPanel.updateNodes(result.nodesExplored);
                this.eduPanel.updatePathLength(result.pathLength);
                this.eduPanel.updateExecTime(result.execTime);

                if (result.found) {
                    this.totalPathLength += result.pathLength;
                    // Follow the path
                    this.robot.followPath(result.path, () => {
                        // Path complete — check for rescue
                        this._checkSurvivorRescue();
                        // Auto-run to next survivor if in AI mode
                        if (this.isAIMode && !this.scoreManager.isComplete()) {
                            setTimeout(() => {
                                if (this.isAIMode && this.state === STATE.PLAYING) {
                                    this.runAI();
                                }
                            }, 500);
                        }
                    });
                } else {
                    this.ui.showToast('No path found to survivor!', 'error', '❌');
                }

                // Save algorithm stats
                this.storage.saveAlgorithmStats(this.currentAlgorithm, {
                    nodesExplored: result.nodesExplored,
                    pathLength: result.pathLength,
                    execTime: result.execTime,
                    found: result.found,
                    level: this.levelManager.currentLevel + 1
                });
            }
        );
    }

    // ═══════════════════════════════════════════════════
    // GAME LOGIC
    // ═══════════════════════════════════════════════════
    _checkSurvivorRescue() {
        const robotGrid = this.robot.getGridPosition();

        for (const survivor of this.survivors) {
            if (survivor.rescued) continue;

            if (this.robot.isNearGridPos(survivor.gridX, survivor.gridY, 1.2)) {
                const key = `${survivor.gridX},${survivor.gridY}`;
                if (this.rescuedSet.has(key)) continue;

                this.rescuedSet.add(key);
                survivor.rescue();
                this.scoreManager.addRescue();

                // Effects
                const world = gridToWorld(survivor.gridX, survivor.gridY, TILE_SIZE);
                this.effects.spawnRescueBurst(world.x, 0.5, world.z);
                this.audio.playRescue();

                // Update UI
                this.hud.updateScore(this.scoreManager.getScore());
                this.hud.updateSurvivors(
                    this.scoreManager.survivorsRescued,
                    this.scoreManager.totalSurvivors
                );
                this.hud.showRescueNotification(
                    this.scoreManager.survivorsRescued,
                    this.scoreManager.totalSurvivors
                );
                this.eduPanel.updateRescued(this.scoreManager.survivorsRescued);

                this.ui.showToast(
                    `Survivor rescued! (${this.scoreManager.survivorsRescued}/${this.scoreManager.totalSurvivors})`,
                    'success',
                    '🆘'
                );

                // Check win condition
                if (this.scoreManager.isComplete()) {
                    setTimeout(() => this._onVictory(), 800);
                }
            }
        }
    }

    _onTimeUp() {
        this.state = STATE.GAME_OVER;
        this.robot.stopPath();
        this.audio.stopMusic();
        this.audio.playGameOver();
        this.input.releasePointerLock();

        const info = ALGORITHM_INFO[this.currentAlgorithm];
        this.ui.showGameOver({
            reason: 'Time ran out!',
            survivorsProgress: this.scoreManager.getProgress(),
            score: this.scoreManager.getScore(),
            algorithmName: info.name
        });
    }

    _onVictory() {
        this.state = STATE.VICTORY;
        this.timerManager.pause();
        this.robot.stopPath();
        this.audio.stopMusic();
        this.audio.playVictory();
        this.input.releasePointerLock();

        // Calculate bonuses
        const remaining = this.timerManager.getRemaining();
        this.scoreManager.addTimeBonus(remaining);

        const config = this.levelManager.getCurrentConfig();
        if (this.lastAIResult) {
            this.scoreManager.addPathEfficiency(
                this.lastAIResult.pathLength,
                this.robot.totalMoves
            );
            this.scoreManager.addFewNodesBonus(
                this.totalNodesExplored,
                config.gridSize
            );
        }

        const finalScore = this.scoreManager.getScore();
        const stars = this.levelManager.calculateStars(finalScore);

        // Save progress
        this.levelManager.setStars(stars);
        this.levelManager.unlockNext();
        this.storage.saveHighScore(config.id, finalScore);
        this.storage.saveBestTime(config.id, config.timeLimit - remaining);

        // Calculate efficiency
        const efficiency = this.robot.totalMoves > 0
            ? Math.round((this.totalPathLength / this.robot.totalMoves) * 100)
            : 100;

        const info = ALGORITHM_INFO[this.currentAlgorithm];
        this.ui.showVictory({
            survivorsProgress: this.scoreManager.getProgress(),
            timeRemaining: formatTime(remaining),
            score: finalScore,
            stars,
            algorithmName: info.name,
            nodesExplored: this.totalNodesExplored,
            efficiency,
            hasNextLevel: this.levelManager.hasNextLevel()
        });
    }

    // ═══════════════════════════════════════════════════
    // UPDATE LOOP
    // ═══════════════════════════════════════════════════
    _update(dt, time) {
        if (this.state !== STATE.PLAYING) return;

        // Timer
        this.timerManager.update(dt);
        this.hud.updateTimer(
            this.timerManager.getFormatted(),
            this.timerManager.isUrgent()
        );

        // Manual movement
        if (!this.isAIMode || !this.robot.isFollowingPath) {
            const move = this.input.getMovement();
            if (move.isMoving) {
                const moved = this.robot.moveManual(move.x, move.z, dt, this.grid);
                if (!moved) {
                    this.scoreManager.addCollision();
                    this.audio.playCollision();
                    this.effects.spawnSparks(
                        this.robot.position.x,
                        0.3,
                        this.robot.position.z
                    );
                }
            }
        }

        // Robot update
        this.robot.update(dt, time);

        // Camera follow
        this.engine.setCameraAngle(this.input.getCameraAngle());
        this.engine.followTarget(this.robot.position, dt);

        // World updates
        this.world.update(time);
        this.lights.update(time);
        this.effects.update(dt);
        this.visualizer.update(time);

        // Survivor updates
        for (const s of this.survivors) {
            s.update(time);
        }

        // Check manual rescue
        if (!this.isAIMode) {
            this._checkSurvivorRescue();
        }

        // Minimap
        const robotGrid = this.robot.getGridPosition();
        this.hud.drawMinimap(this.grid, robotGrid, this.grid.survivorPositions, this.rescuedSet);
    }
}

// ═══════════════════════════════════════════════════
// BOOTSTRAP
// ═══════════════════════════════════════════════════
window.addEventListener('DOMContentLoaded', () => {
    window.game = new Game();
});
