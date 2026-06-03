/**
 * Lights.js — Scene lighting setup with emergency effects
 */
import * as THREE from 'https://unpkg.com/three@0.160.0/build/three.module.js';
import { COLORS, TILE_SIZE } from '../utils/Constants.js';

export class Lights {
    constructor(scene) {
        this.scene = scene;
        this.group = new THREE.Group();
        this.group.name = 'lights';
        this.emergencyLights = [];

        this._setupLights();
        this.scene.add(this.group);
    }

    _setupLights() {
        // Ambient light (bright — daytime atmosphere)
        this.ambient = new THREE.AmbientLight(0xddeeff, 0.9);
        this.group.add(this.ambient);

        // Directional (sunlight)
        this.sun = new THREE.DirectionalLight(0xffffee, 1.2);
        this.sun.position.set(20, 30, 10);
        this.sun.castShadow = true;
        this.sun.shadow.mapSize.width = 2048;
        this.sun.shadow.mapSize.height = 2048;
        this.sun.shadow.camera.near = 1;
        this.sun.shadow.camera.far = 100;
        this.sun.shadow.camera.left = -40;
        this.sun.shadow.camera.right = 40;
        this.sun.shadow.camera.top = 40;
        this.sun.shadow.camera.bottom = -40;
        this.group.add(this.sun);

        // Hemisphere light (sky + ground bounce)
        this.hemi = new THREE.HemisphereLight(0xffffff, 0xc0c8d0, 0.7);
        this.group.add(this.hemi);
    }

    /** Add emergency rotating lights at a grid position */
    addEmergencyLight(gx, gy) {
        const x = gx * TILE_SIZE + TILE_SIZE / 2;
        const z = gy * TILE_SIZE + TILE_SIZE / 2;

        // Red light
        const red = new THREE.PointLight(COLORS.EMERGENCY_RED, 2, 8, 2);
        red.position.set(x - 0.3, 2.5, z);
        this.group.add(red);

        // Blue light
        const blue = new THREE.PointLight(COLORS.EMERGENCY_BLUE, 2, 8, 2);
        blue.position.set(x + 0.3, 2.5, z);
        this.group.add(blue);

        // Physical light bar
        const barGeom = new THREE.BoxGeometry(0.8, 0.15, 0.2);
        const barMat = new THREE.MeshStandardMaterial({ color: 0x333333, metalness: 0.8 });
        const bar = new THREE.Mesh(barGeom, barMat);
        bar.position.set(x, 2.4, z);
        this.group.add(bar);

        // Red lens
        const lensGeom = new THREE.SphereGeometry(0.1, 8, 8);
        const redLens = new THREE.Mesh(lensGeom, new THREE.MeshBasicMaterial({ color: COLORS.EMERGENCY_RED }));
        redLens.position.set(x - 0.25, 2.5, z);
        this.group.add(redLens);

        // Blue lens
        const blueLens = new THREE.Mesh(lensGeom, new THREE.MeshBasicMaterial({ color: COLORS.EMERGENCY_BLUE }));
        blueLens.position.set(x + 0.25, 2.5, z);
        this.group.add(blueLens);

        this.emergencyLights.push({ red, blue, phase: Math.random() * Math.PI * 2 });
    }

    /** Add emergency lights around the map edges */
    addEdgeLights(gridSize) {
        const spacing = Math.max(4, Math.floor(gridSize / 4));
        for (let i = 0; i < gridSize; i += spacing) {
            this.addEmergencyLight(0, i);
            this.addEmergencyLight(gridSize - 1, i);
            this.addEmergencyLight(i, 0);
            this.addEmergencyLight(i, gridSize - 1);
        }
    }

    /** Update emergency light flashing */
    update(time) {
        for (const el of this.emergencyLights) {
            const t = time * 4 + el.phase;
            el.red.intensity = Math.sin(t) > 0 ? 3 : 0.2;
            el.blue.intensity = Math.sin(t) > 0 ? 0.2 : 3;
        }
    }

    /** Clear all lights */
    clear() {
        while (this.group.children.length > 0) {
            const child = this.group.children[0];
            if (child.geometry) child.geometry.dispose();
            if (child.material) child.material.dispose();
            this.group.remove(child);
        }
        this.emergencyLights = [];
        this._setupLights();
    }

    dispose() {
        this.clear();
        this.scene.remove(this.group);
    }
}
