/**
 * Robot.js — Player rescue robot model, movement, and animations
 */
import * as THREE from 'https://unpkg.com/three@0.160.0/build/three.module.js';
import { COLORS, TILE_SIZE, ROBOT_SPEED, AI_MOVE_SPEED } from '../utils/Constants.js';
import { lerp, gridToWorld, worldToGrid } from '../utils/Helpers.js';

export class Robot {
    constructor(scene) {
        this.scene = scene;
        this.group = new THREE.Group();
        this.group.name = 'robot';

        this.position = new THREE.Vector3(0, 0, 0);
        this.targetPosition = new THREE.Vector3(0, 0, 0);
        this.rotation = 0;
        this.targetRotation = 0;
        this.speed = ROBOT_SPEED;

        // AI path following
        this.aiPath = [];
        this.aiPathIndex = 0;
        this.isFollowingPath = false;
        this.onReachTarget = null;

        // Stats
        this.totalMoves = 0;
        this.collisions = 0;

        this._buildModel();
        this.scene.add(this.group);
    }

    _buildModel() {
        // ── Body ──
        const bodyGeom = new THREE.BoxGeometry(0.8, 0.5, 1.0);
        const bodyMat = new THREE.MeshStandardMaterial({
            color: COLORS.ROBOT_BODY,
            roughness: 0.3,
            metalness: 0.7
        });
        this.body = new THREE.Mesh(bodyGeom, bodyMat);
        this.body.position.y = 0.45;
        this.body.castShadow = true;
        this.group.add(this.body);

        // ── Head ──
        const headGeom = new THREE.BoxGeometry(0.5, 0.35, 0.5);
        const headMat = new THREE.MeshStandardMaterial({
            color: COLORS.ROBOT_BODY,
            roughness: 0.3,
            metalness: 0.8
        });
        this.head = new THREE.Mesh(headGeom, headMat);
        this.head.position.set(0, 0.9, 0);
        this.head.castShadow = true;
        this.group.add(this.head);

        // ── Eyes (emissive) ──
        const eyeGeom = new THREE.SphereGeometry(0.06, 8, 8);
        const eyeMat = new THREE.MeshBasicMaterial({ color: COLORS.ROBOT_EYE });
        const leftEye = new THREE.Mesh(eyeGeom, eyeMat);
        leftEye.position.set(-0.12, 0.92, 0.26);
        this.group.add(leftEye);

        const rightEye = new THREE.Mesh(eyeGeom, eyeMat);
        rightEye.position.set(0.12, 0.92, 0.26);
        this.group.add(rightEye);

        // ── Antenna ──
        const antennaGeom = new THREE.CylinderGeometry(0.02, 0.02, 0.35, 6);
        const antennaMat = new THREE.MeshStandardMaterial({
            color: COLORS.ROBOT_ACCENT,
            metalness: 0.9
        });
        const antenna = new THREE.Mesh(antennaGeom, antennaMat);
        antenna.position.set(0, 1.25, 0);
        this.group.add(antenna);

        // Antenna tip (glowing)
        const tipGeom = new THREE.SphereGeometry(0.05, 8, 8);
        const tipMat = new THREE.MeshBasicMaterial({ color: COLORS.ROBOT_EYE });
        this.antennaTip = new THREE.Mesh(tipGeom, tipMat);
        this.antennaTip.position.set(0, 1.45, 0);
        this.group.add(this.antennaTip);

        // ── Wheels (4 cylinders) ──
        const wheelGeom = new THREE.CylinderGeometry(0.15, 0.15, 0.12, 12);
        const wheelMat = new THREE.MeshStandardMaterial({
            color: 0x333333,
            roughness: 0.9,
            metalness: 0.3
        });
        this.wheels = [];
        const wheelPositions = [
            { x: -0.4, z: -0.35 },
            { x: 0.4, z: -0.35 },
            { x: -0.4, z: 0.35 },
            { x: 0.4, z: 0.35 }
        ];
        for (const wp of wheelPositions) {
            const wheel = new THREE.Mesh(wheelGeom, wheelMat);
            wheel.rotation.z = Math.PI / 2;
            wheel.position.set(wp.x, 0.15, wp.z);
            wheel.castShadow = true;
            this.group.add(wheel);
            this.wheels.push(wheel);
        }

        // ── Accent stripes ──
        const stripeGeom = new THREE.BoxGeometry(0.82, 0.05, 0.2);
        const stripeMat = new THREE.MeshBasicMaterial({
            color: COLORS.ROBOT_ACCENT,
            transparent: true,
            opacity: 0.8
        });
        const stripe = new THREE.Mesh(stripeGeom, stripeMat);
        stripe.position.set(0, 0.5, 0.35);
        this.group.add(stripe);

        // ── Headlight ──
        this.headlight = new THREE.SpotLight(0xffffff, 1, 15, Math.PI / 6, 0.5, 1);
        this.headlight.position.set(0, 0.7, 0.6);
        this.headlight.target.position.set(0, 0, 3);
        this.group.add(this.headlight);
        this.group.add(this.headlight.target);
    }

    /** Set robot position on the grid */
    setGridPosition(gx, gy) {
        const world = gridToWorld(gx, gy, TILE_SIZE);
        this.position.set(world.x, 0, world.z);
        this.targetPosition.copy(this.position);
        this.group.position.copy(this.position);
    }

    /** Get current grid position */
    getGridPosition() {
        return worldToGrid(this.position.x, this.position.z, TILE_SIZE);
    }

    /** Move robot with WASD input (direction vector) */
    moveManual(dx, dz, dt, grid) {
        const moveX = dx * this.speed * dt;
        const moveZ = dz * this.speed * dt;

        // Check collision
        const newX = this.position.x + moveX;
        const newZ = this.position.z + moveZ;

        const gridPos = worldToGrid(newX, newZ, TILE_SIZE);
        if (grid.isWalkable(gridPos.x, gridPos.y)) {
            this.position.x = newX;
            this.position.z = newZ;
            this.totalMoves++;

            // Update rotation to face movement direction
            if (Math.abs(dx) > 0.01 || Math.abs(dz) > 0.01) {
                this.targetRotation = Math.atan2(dx, dz);
            }
        } else {
            this.collisions++;
            return false; // Collision
        }
        return true;
    }

    /** Start following an AI-computed path */
    followPath(path, onComplete) {
        if (!path || path.length === 0) return;
        this.aiPath = path;
        this.aiPathIndex = 0;
        this.isFollowingPath = true;
        this.onReachTarget = onComplete;
        this._setNextPathTarget();
    }

    /** Stop AI path following */
    stopPath() {
        this.isFollowingPath = false;
        this.aiPath = [];
        this.aiPathIndex = 0;
    }

    _setNextPathTarget() {
        if (this.aiPathIndex >= this.aiPath.length) {
            this.isFollowingPath = false;
            if (this.onReachTarget) this.onReachTarget();
            return;
        }
        const target = this.aiPath[this.aiPathIndex];
        const world = gridToWorld(target.x, target.y, TILE_SIZE);
        this.targetPosition.set(world.x, 0, world.z);
    }

    /** Update robot each frame */
    update(dt, time) {
        // AI path following
        if (this.isFollowingPath) {
            const dir = new THREE.Vector3().subVectors(this.targetPosition, this.position);
            const dist = dir.length();

            if (dist < 0.15) {
                this.position.copy(this.targetPosition);
                this.aiPathIndex++;
                this.totalMoves++;
                this._setNextPathTarget();
            } else {
                dir.normalize();
                const step = AI_MOVE_SPEED * dt;
                this.position.add(dir.multiplyScalar(Math.min(step, dist)));
                this.targetRotation = Math.atan2(dir.x, dir.z);
            }
        }

        // Smooth rotation
        this.rotation = lerp(this.rotation, this.targetRotation, 10 * dt);
        // Handle wrap-around
        if (Math.abs(this.rotation - this.targetRotation) > Math.PI) {
            this.rotation = this.targetRotation;
        }

        // Apply transforms
        this.group.position.copy(this.position);
        this.group.rotation.y = this.rotation;

        // Bobbing animation
        this.group.position.y = Math.sin(time * 3) * 0.03;

        // Wheel rotation
        const wheelSpeed = (this.isFollowingPath ? AI_MOVE_SPEED : 0) * dt * 5;
        for (const wheel of this.wheels) {
            wheel.rotation.x += wheelSpeed;
        }

        // Antenna pulse
        if (this.antennaTip) {
            this.antennaTip.material.opacity = 0.5 + Math.sin(time * 5) * 0.5;
        }
    }

    /** Check if robot is near a grid position */
    isNearGridPos(gx, gy, threshold = 0.5) {
        const world = gridToWorld(gx, gy, TILE_SIZE);
        const dx = this.position.x - world.x;
        const dz = this.position.z - world.z;
        return Math.sqrt(dx * dx + dz * dz) < threshold;
    }

    /** Reset robot stats */
    resetStats() {
        this.totalMoves = 0;
        this.collisions = 0;
    }

    dispose() {
        this.scene.remove(this.group);
        this.group.traverse(child => {
            if (child.geometry) child.geometry.dispose();
            if (child.material) child.material.dispose();
        });
    }
}
