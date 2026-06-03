/**
 * InputManager.js — Keyboard, mouse, and touch input handling
 */
import { isMobile } from '../utils/Helpers.js';

export class InputManager {
    constructor() {
        this.keys = {};
        this.mouseMovement = { x: 0, y: 0 };
        this.isPointerLocked = false;
        this.cameraAngle = 0;
        this.touchInput = { x: 0, y: 0 };
        this.mobile = isMobile();

        this._setupKeyboard();
        this._setupMouse();
        if (this.mobile) {
            this._setupTouch();
        }
    }

    _setupKeyboard() {
        document.addEventListener('keydown', e => {
            this.keys[e.code] = true;
        });
        document.addEventListener('keyup', e => {
            this.keys[e.code] = false;
        });
    }

    _setupMouse() {
        const canvas = document.getElementById('game-canvas');

        canvas.addEventListener('click', () => {
            if (!this.isPointerLocked) {
                canvas.requestPointerLock?.();
            }
        });

        document.addEventListener('pointerlockchange', () => {
            this.isPointerLocked = document.pointerLockElement === canvas;
        });

        document.addEventListener('mousemove', e => {
            if (this.isPointerLocked) {
                this.cameraAngle -= e.movementX * 0.003;
            }
        });
    }

    _setupTouch() {
        const joystick = document.getElementById('touch-joystick');
        const knob = document.getElementById('joystick-knob');
        const container = document.getElementById('touch-controls');

        if (container) container.classList.remove('hidden');

        if (!joystick || !knob) return;

        let touching = false;
        let startX = 0, startY = 0;
        const maxDist = 50;

        joystick.addEventListener('touchstart', e => {
            e.preventDefault();
            touching = true;
            const touch = e.touches[0];
            const rect = joystick.getBoundingClientRect();
            startX = rect.left + rect.width / 2;
            startY = rect.top + rect.height / 2;
        });

        document.addEventListener('touchmove', e => {
            if (!touching) return;
            e.preventDefault();
            const touch = e.touches[0];
            let dx = touch.clientX - startX;
            let dy = touch.clientY - startY;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist > maxDist) {
                dx = (dx / dist) * maxDist;
                dy = (dy / dist) * maxDist;
            }
            knob.style.transform = `translate(${dx}px, ${dy}px)`;
            this.touchInput.x = dx / maxDist;
            this.touchInput.y = dy / maxDist;
        }, { passive: false });

        document.addEventListener('touchend', () => {
            touching = false;
            knob.style.transform = 'translate(0, 0)';
            this.touchInput.x = 0;
            this.touchInput.y = 0;
        });
    }

    /** Get normalized movement vector from WASD or touch */
    getMovement() {
        let dx = 0, dz = 0;

        if (this.mobile) {
            dx = this.touchInput.x;
            dz = this.touchInput.y;
        } else {
            if (this.keys['KeyW'] || this.keys['ArrowUp']) dz = -1;
            if (this.keys['KeyS'] || this.keys['ArrowDown']) dz = 1;
            if (this.keys['KeyA'] || this.keys['ArrowLeft']) dx = -1;
            if (this.keys['KeyD'] || this.keys['ArrowRight']) dx = 1;
        }

        // Normalize diagonal movement
        const len = Math.sqrt(dx * dx + dz * dz);
        if (len > 1) {
            dx /= len;
            dz /= len;
        }

        // Rotate movement by camera angle
        const cos = Math.cos(this.cameraAngle);
        const sin = Math.sin(this.cameraAngle);
        const rotX = dx * cos - dz * sin;
        const rotZ = dx * sin + dz * cos;

        return { x: rotX, z: rotZ, isMoving: len > 0.1 };
    }

    /** Check if a key is pressed */
    isPressed(code) {
        return !!this.keys[code];
    }

    /** Consume a key press (returns true once, then false until re-pressed) */
    consumeKey(code) {
        if (this.keys[code]) {
            this.keys[code] = false;
            return true;
        }
        return false;
    }

    /** Get camera angle */
    getCameraAngle() {
        return this.cameraAngle;
    }

    /** Release pointer lock */
    releasePointerLock() {
        document.exitPointerLock?.();
    }
}
