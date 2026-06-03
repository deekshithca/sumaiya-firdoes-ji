/**
 * Survivor.js — Survivor NPC models with pulse/SOS effects
 */
import * as THREE from 'https://unpkg.com/three@0.160.0/build/three.module.js';
import { COLORS, TILE_SIZE } from '../utils/Constants.js';
import { gridToWorld } from '../utils/Helpers.js';

export class Survivor {
    constructor(scene, gx, gy) {
        this.scene = scene;
        this.gridX = gx;
        this.gridY = gy;
        this.rescued = false;
        this.group = new THREE.Group();
        this.group.name = `survivor-${gx}-${gy}`;

        this._buildModel();

        const world = gridToWorld(gx, gy, TILE_SIZE);
        this.group.position.set(world.x, 0, world.z);
        this.scene.add(this.group);
    }

    _buildModel() {
        // ── Body (capsule-like) ──
        const bodyGeom = new THREE.CylinderGeometry(0.2, 0.25, 0.7, 8);
        const bodyMat = new THREE.MeshStandardMaterial({
            color: COLORS.SURVIVOR,
            roughness: 0.6,
            metalness: 0.2
        });
        this.body = new THREE.Mesh(bodyGeom, bodyMat);
        this.body.position.y = 0.55;
        this.body.castShadow = true;
        this.group.add(this.body);

        // ── Head ──
        const headGeom = new THREE.SphereGeometry(0.18, 12, 12);
        const headMat = new THREE.MeshStandardMaterial({
            color: 0xffcc88,
            roughness: 0.7
        });
        this.head = new THREE.Mesh(headGeom, headMat);
        this.head.position.y = 1.05;
        this.head.castShadow = true;
        this.group.add(this.head);

        // ── Arms (reaching up — SOS pose) ──
        const armGeom = new THREE.CylinderGeometry(0.05, 0.05, 0.5, 6);
        const armMat = new THREE.MeshStandardMaterial({ color: COLORS.SURVIVOR });

        const leftArm = new THREE.Mesh(armGeom, armMat);
        leftArm.position.set(-0.25, 1.0, 0);
        leftArm.rotation.z = Math.PI / 4;
        this.group.add(leftArm);

        const rightArm = new THREE.Mesh(armGeom, armMat);
        rightArm.position.set(0.25, 1.0, 0);
        rightArm.rotation.z = -Math.PI / 4;
        this.group.add(rightArm);

        // ── SOS Glow Ring ──
        const glowGeom = new THREE.RingGeometry(0.6, 0.75, 24);
        const glowMat = new THREE.MeshBasicMaterial({
            color: COLORS.SURVIVOR_GLOW,
            transparent: true,
            opacity: 0.5,
            side: THREE.DoubleSide
        });
        this.glowRing = new THREE.Mesh(glowGeom, glowMat);
        this.glowRing.rotation.x = -Math.PI / 2;
        this.glowRing.position.y = 0.05;
        this.group.add(this.glowRing);

        // ── Beacon light ──
        this.beacon = new THREE.PointLight(COLORS.SURVIVOR_GLOW, 1.5, 6, 2);
        this.beacon.position.y = 1.5;
        this.group.add(this.beacon);

        // ── Marker pillar (transparent cylinder rising up) ──
        const pillarGeom = new THREE.CylinderGeometry(0.03, 0.03, 4, 6);
        const pillarMat = new THREE.MeshBasicMaterial({
            color: COLORS.SURVIVOR_GLOW,
            transparent: true,
            opacity: 0.2
        });
        const pillar = new THREE.Mesh(pillarGeom, pillarMat);
        pillar.position.y = 2;
        this.group.add(pillar);

        // ── Floating marker above ──
        const markerGeom = new THREE.OctahedronGeometry(0.15, 0);
        const markerMat = new THREE.MeshBasicMaterial({
            color: COLORS.SURVIVOR_GLOW,
            transparent: true,
            opacity: 0.8
        });
        this.marker = new THREE.Mesh(markerGeom, markerMat);
        this.marker.position.y = 4;
        this.group.add(this.marker);
    }

    /** Animate survivor each frame */
    update(time) {
        if (this.rescued) return;

        // Pulse glow ring
        if (this.glowRing) {
            const scale = 1 + Math.sin(time * 2) * 0.15;
            this.glowRing.scale.set(scale, scale, 1);
            this.glowRing.material.opacity = 0.3 + Math.sin(time * 3) * 0.2;
        }

        // Beacon pulse
        if (this.beacon) {
            this.beacon.intensity = 1 + Math.sin(time * 4) * 0.5;
        }

        // Float marker
        if (this.marker) {
            this.marker.position.y = 3.5 + Math.sin(time * 2) * 0.3;
            this.marker.rotation.y = time * 2;
        }

        // Slight body sway (calling for help)
        if (this.body) {
            this.body.rotation.z = Math.sin(time * 1.5) * 0.1;
        }
    }

    /** Mark as rescued and play effect */
    rescue() {
        if (this.rescued) return;
        this.rescued = true;

        // Fade out and rise
        const fadeOut = () => {
            this.group.position.y += 0.05;
            this.group.traverse(child => {
                if (child.material) {
                    if (child.material.transparent) {
                        child.material.opacity *= 0.92;
                    } else {
                        child.material.transparent = true;
                        child.material.opacity = 0.9;
                    }
                }
            });
            if (this.group.position.y < 3) {
                requestAnimationFrame(fadeOut);
            } else {
                this.dispose();
            }
        };
        fadeOut();
    }

    dispose() {
        this.group.traverse(child => {
            if (child.geometry) child.geometry.dispose();
            if (child.material) child.material.dispose();
        });
        this.scene.remove(this.group);
    }
}
