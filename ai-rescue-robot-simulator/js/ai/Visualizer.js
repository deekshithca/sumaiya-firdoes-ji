/**
 * Visualizer.js — Real-time visualization of AI search algorithms in 3D
 * Creates colored overlays on the ground plane to show search progression
 */
import * as THREE from 'https://unpkg.com/three@0.160.0/build/three.module.js';
import { COLORS, TILE_SIZE, AI_STEP_DELAY } from '../utils/Constants.js';

export class Visualizer {
    constructor(scene) {
        this.scene = scene;
        this.group = new THREE.Group();
        this.group.name = 'ai-visualization';
        this.scene.add(this.group);

        this.meshes = new Map();       // key -> mesh
        this.isRunning = false;
        this.generator = null;
        this.stepDelay = AI_STEP_DELAY;
        this.onStep = null;            // Callback for each step
        this.onComplete = null;        // Callback when done
        this._stepTimer = null;

        // Materials (shared for performance)
        this.materials = {
            explored: new THREE.MeshBasicMaterial({
                color: COLORS.VIS_EXPLORED,
                transparent: true,
                opacity: 0.35,
                side: THREE.DoubleSide
            }),
            frontier: new THREE.MeshBasicMaterial({
                color: COLORS.VIS_FRONTIER,
                transparent: true,
                opacity: 0.5,
                side: THREE.DoubleSide
            }),
            path: new THREE.MeshBasicMaterial({
                color: COLORS.VIS_PATH,
                transparent: true,
                opacity: 0.7,
                side: THREE.DoubleSide
            }),
            current: new THREE.MeshBasicMaterial({
                color: COLORS.VIS_CURRENT,
                transparent: true,
                opacity: 0.8,
                side: THREE.DoubleSide
            }),
            start: new THREE.MeshBasicMaterial({
                color: COLORS.VIS_START,
                transparent: true,
                opacity: 0.8,
                side: THREE.DoubleSide
            }),
            goal: new THREE.MeshBasicMaterial({
                color: COLORS.VIS_GOAL,
                transparent: true,
                opacity: 0.8,
                side: THREE.DoubleSide
            })
        };

        // Shared geometry
        this.tileGeometry = new THREE.PlaneGeometry(TILE_SIZE * 0.9, TILE_SIZE * 0.9);
    }

    /** Set the step delay in ms */
    setStepDelay(ms) {
        this.stepDelay = ms;
    }

    /** Clear all visualization meshes */
    clear() {
        this.stop();
        for (const [, mesh] of this.meshes) {
            this.group.remove(mesh);
            mesh.geometry.dispose();
        }
        this.meshes.clear();
    }

    /** Place a colored tile on the grid */
    _placeTile(x, y, materialKey) {
        const key = `${x},${y}`;
        // Remove existing tile at this position
        if (this.meshes.has(key)) {
            const old = this.meshes.get(key);
            this.group.remove(old);
        }

        const mesh = new THREE.Mesh(this.tileGeometry, this.materials[materialKey]);
        mesh.rotation.x = -Math.PI / 2;
        mesh.position.set(
            x * TILE_SIZE + TILE_SIZE / 2,
            0.05,
            y * TILE_SIZE + TILE_SIZE / 2
        );
        this.group.add(mesh);
        this.meshes.set(key, mesh);
    }

    /** Highlight the start position */
    markStart(x, y) {
        this._placeTile(x, y, 'start');
    }

    /** Highlight the goal position */
    markGoal(x, y) {
        this._placeTile(x, y, 'goal');
    }

    /** Run a search generator with step-by-step visualization */
    async runVisualized(generator, onStep, onComplete) {
        this.clear();
        this.generator = generator;
        this.isRunning = true;
        this.onStep = onStep;
        this.onComplete = onComplete;

        const step = () => {
            if (!this.isRunning) return;

            const { value, done } = this.generator.next();
            if (done || !value) {
                this.isRunning = false;
                return;
            }

            switch (value.type) {
                case 'explore':
                    this._placeTile(value.x, value.y, 'explored');
                    if (this.onStep) this.onStep(value);
                    break;

                case 'frontier':
                    this._placeTile(value.x, value.y, 'frontier');
                    break;

                case 'done':
                    // Highlight the final path
                    if (value.found && value.path) {
                        for (const p of value.path) {
                            this._placeTile(p.x, p.y, 'path');
                        }
                    }
                    this.isRunning = false;
                    if (this.onStep) this.onStep(value);
                    if (this.onComplete) this.onComplete(value);
                    return;
            }

            this._stepTimer = setTimeout(step, this.stepDelay);
        };

        step();
    }

    /** Run search instantly (no animation) and show result */
    runInstant(result) {
        this.clear();
        if (result.found && result.path) {
            for (const p of result.path) {
                this._placeTile(p.x, p.y, 'path');
            }
        }
    }

    /** Stop the current visualization */
    stop() {
        this.isRunning = false;
        if (this._stepTimer) {
            clearTimeout(this._stepTimer);
            this._stepTimer = null;
        }
    }

    /** Animate the path tiles (pulsing effect) */
    update(time) {
        // Pulse the path tiles
        if (this.materials.path) {
            this.materials.path.opacity = 0.5 + Math.sin(time * 4) * 0.2;
        }
        if (this.materials.current) {
            this.materials.current.opacity = 0.5 + Math.sin(time * 6) * 0.3;
        }
    }

    dispose() {
        this.clear();
        this.tileGeometry.dispose();
        Object.values(this.materials).forEach(m => m.dispose());
        this.scene.remove(this.group);
    }
}
