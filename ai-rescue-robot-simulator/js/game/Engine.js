/**
 * Engine.js — Three.js renderer, scene, camera, and render loop
 */
import * as THREE from 'https://unpkg.com/three@0.160.0/build/three.module.js';
import { CAMERA, COLORS } from '../utils/Constants.js';

export class Engine {
    constructor(canvas) {
        this.canvas = canvas;
        this.clock = new THREE.Clock();
        this.deltaTime = 0;
        this.elapsedTime = 0;
        this.callbacks = [];

        this._initRenderer();
        this._initScene();
        this._initCamera();
        this._handleResize();

        // Start render loop
        this._animate = this._animate.bind(this);
        this._animate();
    }

    _initRenderer() {
        this.renderer = new THREE.WebGLRenderer({
            canvas: this.canvas,
            antialias: true,
            alpha: false
        });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1.2;
        this.renderer.setClearColor(COLORS.SKY, 1);
    }

    _initScene() {
        this.scene = new THREE.Scene();
        this.scene.fog = new THREE.FogExp2(COLORS.FOG, 0.015);
        this.scene.background = new THREE.Color(COLORS.SKY);
    }

    _initCamera() {
        this.camera = new THREE.PerspectiveCamera(
            CAMERA.FOV,
            window.innerWidth / window.innerHeight,
            CAMERA.NEAR,
            CAMERA.FAR
        );
        this.camera.position.set(0, CAMERA.OFFSET_Y, CAMERA.OFFSET_Z);
        this.camera.lookAt(0, 0, 0);

        // Camera follow target
        this.cameraTarget = new THREE.Vector3(0, 0, 0);
        this.cameraOffset = new THREE.Vector3(0, CAMERA.OFFSET_Y, CAMERA.OFFSET_Z);
        this.cameraAngleY = 0;  // Horizontal rotation
    }

    _handleResize() {
        window.addEventListener('resize', () => {
            const w = window.innerWidth;
            const h = window.innerHeight;
            this.camera.aspect = w / h;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(w, h);
        });
    }

    /** Register a callback to run each frame: fn(deltaTime, elapsedTime) */
    onUpdate(fn) {
        this.callbacks.push(fn);
    }

    /** Remove an update callback */
    offUpdate(fn) {
        this.callbacks = this.callbacks.filter(cb => cb !== fn);
    }

    /** Update camera to follow a target position */
    followTarget(targetPos, dt) {
        // Smooth follow
        this.cameraTarget.lerp(targetPos, 5 * dt);

        // Orbit around target based on mouse angle
        const offset = this.cameraOffset.clone();
        offset.applyAxisAngle(new THREE.Vector3(0, 1, 0), this.cameraAngleY);

        const desiredPos = this.cameraTarget.clone().add(offset);
        this.camera.position.lerp(desiredPos, 5 * dt);
        this.camera.lookAt(this.cameraTarget);
    }

    /** Set camera orbit angle (from mouse input) */
    setCameraAngle(angle) {
        this.cameraAngleY = angle;
    }

    /** Set quality level */
    setQuality(level) {
        switch (level) {
            case 'low':
                this.renderer.setPixelRatio(1);
                this.renderer.shadowMap.enabled = false;
                break;
            case 'medium':
                this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
                this.renderer.shadowMap.enabled = true;
                break;
            case 'high':
                this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
                this.renderer.shadowMap.enabled = true;
                break;
        }
    }

    /** Clear the scene (keep lights, fog) */
    clearScene() {
        const toRemove = [];
        this.scene.traverse(child => {
            if (child !== this.scene) toRemove.push(child);
        });
        toRemove.forEach(obj => {
            if (obj.geometry) obj.geometry.dispose();
            if (obj.material) {
                if (Array.isArray(obj.material)) {
                    obj.material.forEach(m => m.dispose());
                } else {
                    obj.material.dispose();
                }
            }
            this.scene.remove(obj);
        });
    }

    _animate() {
        requestAnimationFrame(this._animate);
        this.deltaTime = Math.min(this.clock.getDelta(), 0.1); // Cap delta
        this.elapsedTime = this.clock.getElapsedTime();

        for (const cb of this.callbacks) {
            cb(this.deltaTime, this.elapsedTime);
        }

        this.renderer.render(this.scene, this.camera);
    }

    dispose() {
        this.renderer.dispose();
        this.clearScene();
    }
}
