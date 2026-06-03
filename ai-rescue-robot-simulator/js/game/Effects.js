/**
 * Effects.js — Particle systems and visual effects
 */
import * as THREE from 'https://unpkg.com/three@0.160.0/build/three.module.js';
import { COLORS } from '../utils/Constants.js';

export class Effects {
    constructor(scene) {
        this.scene = scene;
        this.particles = [];
        this.rescueEffects = [];
    }

    /** Spawn rescue burst particles at a world position */
    spawnRescueBurst(x, y, z) {
        const count = 30;
        const geom = new THREE.BufferGeometry();
        const positions = new Float32Array(count * 3);
        const velocities = [];

        for (let i = 0; i < count; i++) {
            positions[i * 3] = x;
            positions[i * 3 + 1] = y + 0.5;
            positions[i * 3 + 2] = z;
            velocities.push({
                x: (Math.random() - 0.5) * 4,
                y: Math.random() * 5 + 2,
                z: (Math.random() - 0.5) * 4
            });
        }

        geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));

        const mat = new THREE.PointsMaterial({
            color: COLORS.ROBOT_ACCENT,
            size: 0.15,
            transparent: true,
            opacity: 1,
            blending: THREE.AdditiveBlending,
            depthWrite: false
        });

        const points = new THREE.Points(geom, mat);
        this.scene.add(points);

        this.rescueEffects.push({
            points,
            velocities,
            age: 0,
            maxAge: 1.5
        });
    }

    /** Spawn collision sparks */
    spawnSparks(x, y, z) {
        const count = 15;
        const geom = new THREE.BufferGeometry();
        const positions = new Float32Array(count * 3);
        const velocities = [];

        for (let i = 0; i < count; i++) {
            positions[i * 3] = x;
            positions[i * 3 + 1] = y + 0.3;
            positions[i * 3 + 2] = z;
            velocities.push({
                x: (Math.random() - 0.5) * 6,
                y: Math.random() * 3,
                z: (Math.random() - 0.5) * 6
            });
        }

        geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        const mat = new THREE.PointsMaterial({
            color: 0xffaa00,
            size: 0.08,
            transparent: true,
            opacity: 1,
            blending: THREE.AdditiveBlending,
            depthWrite: false
        });

        const points = new THREE.Points(geom, mat);
        this.scene.add(points);

        this.rescueEffects.push({
            points,
            velocities,
            age: 0,
            maxAge: 0.8
        });
    }

    /** Update all particle effects */
    update(dt) {
        for (let i = this.rescueEffects.length - 1; i >= 0; i--) {
            const effect = this.rescueEffects[i];
            effect.age += dt;

            if (effect.age >= effect.maxAge) {
                this.scene.remove(effect.points);
                effect.points.geometry.dispose();
                effect.points.material.dispose();
                this.rescueEffects.splice(i, 1);
                continue;
            }

            // Update positions
            const positions = effect.points.geometry.attributes.position.array;
            for (let j = 0; j < effect.velocities.length; j++) {
                const v = effect.velocities[j];
                positions[j * 3] += v.x * dt;
                positions[j * 3 + 1] += v.y * dt;
                positions[j * 3 + 2] += v.z * dt;
                v.y -= 9.8 * dt; // Gravity
            }
            effect.points.geometry.attributes.position.needsUpdate = true;

            // Fade out
            const progress = effect.age / effect.maxAge;
            effect.points.material.opacity = 1 - progress;
        }
    }

    dispose() {
        for (const effect of this.rescueEffects) {
            this.scene.remove(effect.points);
            effect.points.geometry.dispose();
            effect.points.material.dispose();
        }
        this.rescueEffects = [];
    }
}
