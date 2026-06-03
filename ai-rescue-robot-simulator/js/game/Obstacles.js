/**
 * Obstacles.js — Dynamic obstacle management for Level 4+
 * Handles moving obstacles that change the grid over time
 */
import * as THREE from 'https://unpkg.com/three@0.160.0/build/three.module.js';
import { CELL, TILE_SIZE, COLORS } from '../utils/Constants.js';
import { randInt, gridToWorld } from '../utils/Helpers.js';

export class Obstacles {
    constructor(scene) {
        this.scene = scene;
        this.dynamicObstacles = [];
        this.lastMoveTime = 0;
    }

    /**
     * Spawn dynamic obstacles on the grid
     * @param {Grid} grid — the pathfinding grid
     * @param {number} count — number of dynamic obstacles
     */
    spawnDynamic(grid, count) {
        for (let i = 0; i < count; i++) {
            let x, y;
            let attempts = 0;
            do {
                x = randInt(1, grid.width - 2);
                y = randInt(1, grid.height - 2);
                attempts++;
            } while (!grid.isWalkable(x, y) && attempts < 100);

            if (attempts >= 100) continue;

            // Create visual
            const geom = new THREE.BoxGeometry(TILE_SIZE * 0.7, 1.5, TILE_SIZE * 0.7);
            const mat = new THREE.MeshStandardMaterial({
                color: 0xff4444,
                transparent: true,
                opacity: 0.7,
                roughness: 0.5,
                metalness: 0.3
            });
            const mesh = new THREE.Mesh(geom, mat);
            const world = gridToWorld(x, y, TILE_SIZE);
            mesh.position.set(world.x, 0.75, world.z);
            mesh.castShadow = true;
            this.scene.add(mesh);

            // Warning ring
            const ringGeom = new THREE.RingGeometry(0.7, 0.85, 16);
            const ringMat = new THREE.MeshBasicMaterial({
                color: 0xff4444,
                transparent: true,
                opacity: 0.4,
                side: THREE.DoubleSide
            });
            const ring = new THREE.Mesh(ringGeom, ringMat);
            ring.rotation.x = -Math.PI / 2;
            ring.position.set(world.x, 0.05, world.z);
            this.scene.add(ring);

            grid.set(x, y, CELL.HAZARD);

            this.dynamicObstacles.push({
                mesh,
                ring,
                gridX: x,
                gridY: y,
                direction: randInt(0, 3), // 0=N, 1=E, 2=S, 3=W
                moveInterval: 5 + Math.random() * 5 // seconds between moves
            });
        }
    }

    /**
     * Update dynamic obstacles — move them periodically
     * @param {number} time — elapsed time
     * @param {Grid} grid — the pathfinding grid
     */
    update(time, grid) {
        for (const obs of this.dynamicObstacles) {
            // Check if it's time to move
            if (time - this.lastMoveTime < 2) continue;

            // Pulse effect
            obs.mesh.material.opacity = 0.5 + Math.sin(time * 3) * 0.2;
            obs.ring.material.opacity = 0.2 + Math.sin(time * 2) * 0.2;
            obs.mesh.position.y = 0.75 + Math.sin(time * 2) * 0.1;
        }

        // Move obstacles every few seconds
        if (time - this.lastMoveTime > 3) {
            this.lastMoveTime = time;
            this._moveObstacles(grid);
        }
    }

    _moveObstacles(grid) {
        const dirs = [
            { dx: 0, dy: -1 },
            { dx: 1, dy: 0 },
            { dx: 0, dy: 1 },
            { dx: -1, dy: 0 }
        ];

        for (const obs of this.dynamicObstacles) {
            // Try to move in current direction
            const d = dirs[obs.direction];
            const nx = obs.gridX + d.dx;
            const ny = obs.gridY + d.dy;

            if (grid.inBounds(nx, ny) && grid.isWalkable(nx, ny) &&
                grid.get(nx, ny) !== CELL.SURVIVOR && grid.get(nx, ny) !== CELL.START) {
                // Clear old position
                grid.set(obs.gridX, obs.gridY, CELL.EMPTY);

                // Move
                obs.gridX = nx;
                obs.gridY = ny;
                grid.set(nx, ny, CELL.HAZARD);

                // Update visual
                const world = gridToWorld(nx, ny, TILE_SIZE);
                obs.mesh.position.x = world.x;
                obs.mesh.position.z = world.z;
                obs.ring.position.x = world.x;
                obs.ring.position.z = world.z;
            } else {
                // Change direction
                obs.direction = randInt(0, 3);
            }
        }
    }

    /** Clear all dynamic obstacles */
    clear() {
        for (const obs of this.dynamicObstacles) {
            this.scene.remove(obs.mesh);
            this.scene.remove(obs.ring);
            obs.mesh.geometry.dispose();
            obs.mesh.material.dispose();
            obs.ring.geometry.dispose();
            obs.ring.material.dispose();
        }
        this.dynamicObstacles = [];
    }

    dispose() {
        this.clear();
    }
}
