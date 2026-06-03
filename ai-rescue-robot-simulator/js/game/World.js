/**
 * World.js — Procedural disaster zone map generation
 * Creates 3D environment with roads, buildings, rubble, trees, hazards
 */
import * as THREE from 'https://unpkg.com/three@0.160.0/build/three.module.js';
import { CELL, TILE_SIZE, WALL_HEIGHT, COLORS } from '../utils/Constants.js';
import { randInt, shuffle, gridToWorld } from '../utils/Helpers.js';
import { Grid } from '../ai/Grid.js';

export class World {
    constructor(scene) {
        this.scene = scene;
        this.group = new THREE.Group();
        this.group.name = 'world';
        this.scene.add(this.group);

        this.grid = null;
        this.dynamicObstacles = [];
    }

    /**
     * Generate a complete level map
     * @param {Object} levelConfig — from LEVELS array in Constants.js
     * @returns {Grid} The generated pathfinding grid
     */
    generate(levelConfig) {
        // Clear previous
        this.clear();

        const size = levelConfig.gridSize;
        this.grid = new Grid(size, size);

        // 1. Lay down ground plane
        this._createGround(size);

        // 2. Create road grid pattern
        this._generateRoads(size);

        // 3. Place buildings
        this._placeBuildings(size, levelConfig.buildingCount);

        // 4. Place rubble/debris
        this._placeRubble(size, levelConfig.rubbleCount);

        // 5. Place trees
        this._placeTrees(size, levelConfig.treeCount);

        // 6. Place hazards
        this._placeHazards(size, levelConfig.hazardCount);

        // 7. Place survivors on walkable tiles
        this._placeSurvivorMarkers(size, levelConfig.survivors);

        // 8. Set start position (ensure it's walkable)
        this._setStartPosition(size);

        return this.grid;
    }

    _createGround(size) {
        const totalSize = size * TILE_SIZE;
        const geometry = new THREE.PlaneGeometry(totalSize, totalSize);
        const material = new THREE.MeshStandardMaterial({
            color: COLORS.GROUND,
            roughness: 0.9,
            metalness: 0.1
        });
        const ground = new THREE.Mesh(geometry, material);
        ground.rotation.x = -Math.PI / 2;
        ground.position.set(totalSize / 2, -0.01, totalSize / 2);
        ground.receiveShadow = true;
        this.group.add(ground);

        // Grid lines (subtle)
        const gridHelper = new THREE.GridHelper(totalSize, size, 0x222244, 0x1a1a33);
        gridHelper.position.set(totalSize / 2, 0.01, totalSize / 2);
        this.group.add(gridHelper);
    }

    _generateRoads(size) {
        // Create road corridors every 4-5 cells
        const roadSpacing = Math.max(3, Math.floor(size / 5));

        for (let i = 0; i < size; i++) {
            for (let j = 0; j < size; j++) {
                if (i % roadSpacing === 0 || j % roadSpacing === 0 ||
                    i % roadSpacing === 1 || j % roadSpacing === 1) {
                    this.grid.set(j, i, CELL.ROAD);
                }
            }
        }

        // Create road surface meshes
        const roadGeom = new THREE.PlaneGeometry(TILE_SIZE, TILE_SIZE);
        const roadMat = new THREE.MeshStandardMaterial({
            color: COLORS.ROAD,
            roughness: 0.8,
            metalness: 0.05
        });

        for (let y = 0; y < size; y++) {
            for (let x = 0; x < size; x++) {
                if (this.grid.get(x, y) === CELL.ROAD) {
                    const road = new THREE.Mesh(roadGeom, roadMat);
                    road.rotation.x = -Math.PI / 2;
                    road.position.set(
                        x * TILE_SIZE + TILE_SIZE / 2,
                        0.02,
                        y * TILE_SIZE + TILE_SIZE / 2
                    );
                    road.receiveShadow = true;
                    this.group.add(road);
                }
            }
        }

        // Road center lines
        const lineGeom = new THREE.PlaneGeometry(TILE_SIZE * 0.05, TILE_SIZE * 0.6);
        const lineMat = new THREE.MeshBasicMaterial({
            color: COLORS.ROAD_LINE,
            transparent: true,
            opacity: 0.4
        });

        for (let y = 0; y < size; y++) {
            for (let x = 0; x < size; x++) {
                if (this.grid.get(x, y) === CELL.ROAD && Math.random() > 0.5) {
                    const line = new THREE.Mesh(lineGeom, lineMat);
                    line.rotation.x = -Math.PI / 2;
                    line.position.set(
                        x * TILE_SIZE + TILE_SIZE / 2,
                        0.03,
                        y * TILE_SIZE + TILE_SIZE / 2
                    );
                    this.group.add(line);
                }
            }
        }
    }

    _placeBuildings(size, count) {
        const placed = 0;
        let attempts = 0;
        const buildings = [];

        while (buildings.length < count && attempts < count * 10) {
            attempts++;
            const bw = randInt(1, 3);
            const bh = randInt(1, 3);
            const bx = randInt(1, size - bw - 1);
            const by = randInt(1, size - bh - 1);

            // Check if area is free (not on roads)
            let canPlace = true;
            for (let dy = 0; dy < bh; dy++) {
                for (let dx = 0; dx < bw; dx++) {
                    const cell = this.grid.get(bx + dx, by + dy);
                    if (cell === CELL.BUILDING || cell === CELL.ROAD) {
                        canPlace = false;
                        break;
                    }
                }
                if (!canPlace) break;
            }

            if (!canPlace) continue;

            // Mark grid
            for (let dy = 0; dy < bh; dy++) {
                for (let dx = 0; dx < bw; dx++) {
                    this.grid.set(bx + dx, by + dy, CELL.BUILDING);
                }
            }

            // Create 3D building
            const isDamaged = Math.random() > 0.4;
            const height = randInt(2, 5) * (isDamaged ? 0.6 : 1);
            const color = isDamaged ? COLORS.BUILDING_DAMAGED : COLORS.BUILDING;

            const geom = new THREE.BoxGeometry(
                bw * TILE_SIZE * 0.9,
                height,
                bh * TILE_SIZE * 0.9
            );
            const mat = new THREE.MeshStandardMaterial({
                color,
                roughness: 0.7,
                metalness: 0.2
            });
            const mesh = new THREE.Mesh(geom, mat);
            mesh.position.set(
                bx * TILE_SIZE + (bw * TILE_SIZE) / 2,
                height / 2,
                by * TILE_SIZE + (bh * TILE_SIZE) / 2
            );
            mesh.castShadow = true;
            mesh.receiveShadow = true;
            this.group.add(mesh);

            // Windows (emissive rectangles)
            if (!isDamaged) {
                this._addWindows(mesh, bw, bh, height);
            }

            // Damage crack effect
            if (isDamaged && Math.random() > 0.5) {
                const crackGeom = new THREE.BoxGeometry(
                    bw * TILE_SIZE * 0.3,
                    height * 0.4,
                    bh * TILE_SIZE * 0.3
                );
                const crackMat = new THREE.MeshStandardMaterial({
                    color: 0x2a2a35,
                    roughness: 1
                });
                const crack = new THREE.Mesh(crackGeom, crackMat);
                crack.position.set(
                    mesh.position.x + (Math.random() - 0.5) * bw * TILE_SIZE * 0.3,
                    height * 0.3,
                    mesh.position.z + (Math.random() - 0.5) * bh * TILE_SIZE * 0.3
                );
                crack.rotation.y = Math.random() * Math.PI;
                this.group.add(crack);
            }

            buildings.push({ x: bx, y: by, w: bw, h: bh });
        }
    }

    _addWindows(buildingMesh, bw, bh, height) {
        const windowGeom = new THREE.PlaneGeometry(0.3, 0.4);
        const windowMat = new THREE.MeshBasicMaterial({
            color: 0xffee88,
            transparent: true,
            opacity: Math.random() > 0.3 ? 0.8 : 0.2
        });

        const numFloors = Math.floor(height / 1.2);
        const sides = [
            { axis: 'x', dir: 1, size: bw },
            { axis: 'x', dir: -1, size: bw },
            { axis: 'z', dir: 1, size: bh },
            { axis: 'z', dir: -1, size: bh }
        ];

        for (const side of sides) {
            for (let floor = 0; floor < numFloors; floor++) {
                const numWindows = Math.floor(side.size * 1.5);
                for (let w = 0; w < numWindows; w++) {
                    const win = new THREE.Mesh(windowGeom, windowMat.clone());
                    const yPos = 0.8 + floor * 1.2 - height / 2;
                    if (side.axis === 'x') {
                        win.position.set(
                            side.dir * (bw * TILE_SIZE * 0.9 / 2 + 0.01),
                            yPos,
                            (w - numWindows / 2 + 0.5) * 0.8
                        );
                        win.rotation.y = Math.PI / 2;
                    } else {
                        win.position.set(
                            (w - numWindows / 2 + 0.5) * 0.8,
                            yPos,
                            side.dir * (bh * TILE_SIZE * 0.9 / 2 + 0.01)
                        );
                    }
                    buildingMesh.add(win);
                }
            }
        }
    }

    _placeRubble(size, count) {
        let placed = 0;
        let attempts = 0;

        while (placed < count && attempts < count * 10) {
            attempts++;
            const x = randInt(0, size - 1);
            const y = randInt(0, size - 1);
            if (this.grid.get(x, y) !== CELL.EMPTY && this.grid.get(x, y) !== CELL.ROAD) continue;

            // Only place rubble on some road tiles — leave most walkable
            if (this.grid.get(x, y) === CELL.ROAD && Math.random() > 0.3) continue;

            this.grid.set(x, y, CELL.RUBBLE);

            // Create rubble mesh (cluster of random boxes)
            const rubbleGroup = new THREE.Group();
            const numPieces = randInt(2, 5);
            for (let i = 0; i < numPieces; i++) {
                const s = Math.random() * 0.5 + 0.15;
                const geom = new THREE.BoxGeometry(s, s * 0.6, s);
                const mat = new THREE.MeshStandardMaterial({
                    color: COLORS.RUBBLE,
                    roughness: 0.9
                });
                const piece = new THREE.Mesh(geom, mat);
                piece.position.set(
                    (Math.random() - 0.5) * TILE_SIZE * 0.6,
                    s * 0.3,
                    (Math.random() - 0.5) * TILE_SIZE * 0.6
                );
                piece.rotation.set(
                    Math.random() * 0.5,
                    Math.random() * Math.PI,
                    Math.random() * 0.3
                );
                piece.castShadow = true;
                rubbleGroup.add(piece);
            }
            rubbleGroup.position.set(
                x * TILE_SIZE + TILE_SIZE / 2,
                0,
                y * TILE_SIZE + TILE_SIZE / 2
            );
            this.group.add(rubbleGroup);
            placed++;
        }
    }

    _placeTrees(size, count) {
        let placed = 0;
        let attempts = 0;

        while (placed < count && attempts < count * 10) {
            attempts++;
            const x = randInt(0, size - 1);
            const y = randInt(0, size - 1);
            if (this.grid.get(x, y) !== CELL.EMPTY) continue;

            this.grid.set(x, y, CELL.TREE);

            // Tree: trunk + foliage cone
            const trunkGeom = new THREE.CylinderGeometry(0.1, 0.15, 1.2, 6);
            const trunkMat = new THREE.MeshStandardMaterial({ color: COLORS.TREE_TRUNK, roughness: 0.9 });
            const trunk = new THREE.Mesh(trunkGeom, trunkMat);
            trunk.position.set(
                x * TILE_SIZE + TILE_SIZE / 2,
                0.6,
                y * TILE_SIZE + TILE_SIZE / 2
            );
            trunk.castShadow = true;
            this.group.add(trunk);

            const leavesGeom = new THREE.ConeGeometry(0.6, 1.5, 6);
            const leavesMat = new THREE.MeshStandardMaterial({
                color: COLORS.TREE_LEAVES,
                roughness: 0.8
            });
            const leaves = new THREE.Mesh(leavesGeom, leavesMat);
            leaves.position.set(
                x * TILE_SIZE + TILE_SIZE / 2,
                1.8,
                y * TILE_SIZE + TILE_SIZE / 2
            );
            leaves.castShadow = true;
            this.group.add(leaves);
            placed++;
        }
    }

    _placeHazards(size, count) {
        let placed = 0;
        let attempts = 0;

        while (placed < count && attempts < count * 10) {
            attempts++;
            const x = randInt(1, size - 2);
            const y = randInt(1, size - 2);
            if (this.grid.get(x, y) !== CELL.EMPTY && this.grid.get(x, y) !== CELL.ROAD) continue;

            this.grid.set(x, y, CELL.HAZARD);

            // Hazard marker (red glowing ring)
            const ringGeom = new THREE.RingGeometry(0.5, 0.7, 16);
            const ringMat = new THREE.MeshBasicMaterial({
                color: COLORS.HAZARD,
                transparent: true,
                opacity: 0.6,
                side: THREE.DoubleSide
            });
            const ring = new THREE.Mesh(ringGeom, ringMat);
            ring.rotation.x = -Math.PI / 2;
            ring.position.set(
                x * TILE_SIZE + TILE_SIZE / 2,
                0.05,
                y * TILE_SIZE + TILE_SIZE / 2
            );
            ring.userData = { type: 'hazard', pulse: true };
            this.group.add(ring);
            placed++;
        }
    }

    _placeSurvivorMarkers(size, count) {
        const walkable = [];
        for (let y = 0; y < size; y++) {
            for (let x = 0; x < size; x++) {
                if (this.grid.isWalkable(x, y) && this.grid.get(x, y) !== CELL.RUBBLE) {
                    walkable.push({ x, y });
                }
            }
        }

        shuffle(walkable);
        const positions = walkable.slice(0, Math.min(count, walkable.length));

        this.grid.survivorPositions = [];
        for (const pos of positions) {
            this.grid.set(pos.x, pos.y, CELL.SURVIVOR);
            this.grid.survivorPositions.push({ x: pos.x, y: pos.y });
        }
    }

    _setStartPosition(size) {
        // Find a walkable cell near the center
        const center = Math.floor(size / 2);
        for (let r = 0; r < size; r++) {
            for (let dx = -r; dx <= r; dx++) {
                for (let dy = -r; dy <= r; dy++) {
                    const x = center + dx;
                    const y = center + dy;
                    if (this.grid.isWalkable(x, y) &&
                        this.grid.get(x, y) !== CELL.SURVIVOR) {
                        this.grid.set(x, y, CELL.START);
                        this.grid.startPos = { x, y };
                        return;
                    }
                }
            }
        }
    }

    /** Update dynamic elements (hazard pulses, etc.) */
    update(time) {
        this.group.traverse(child => {
            if (child.userData && child.userData.pulse) {
                child.material.opacity = 0.3 + Math.sin(time * 3) * 0.3;
            }
        });
    }

    /** Clear the world */
    clear() {
        while (this.group.children.length > 0) {
            const child = this.group.children[0];
            if (child.geometry) child.geometry.dispose();
            if (child.material) {
                if (Array.isArray(child.material)) {
                    child.material.forEach(m => m.dispose());
                } else {
                    child.material.dispose();
                }
            }
            this.group.remove(child);
        }
        this.dynamicObstacles = [];
    }

    dispose() {
        this.clear();
        this.scene.remove(this.group);
    }
}
