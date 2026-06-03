/**
 * AudioManager.js — Web Audio API synthesized sounds
 * No external audio files — all sounds generated procedurally
 */

export class AudioManager {
    constructor() {
        this.ctx = null;
        this.masterGain = null;
        this.musicGain = null;
        this.sfxGain = null;
        this.musicOsc = null;
        this.isMuted = false;
        this.isInitialized = false;
    }

    /** Initialize audio context (must be called from user gesture) */
    init() {
        if (this.isInitialized) return;
        try {
            this.ctx = new (window.AudioContext || window.webkitAudioContext)();
            this.masterGain = this.ctx.createGain();
            this.masterGain.gain.value = 0.5;
            this.masterGain.connect(this.ctx.destination);

            this.musicGain = this.ctx.createGain();
            this.musicGain.gain.value = 0.3;
            this.musicGain.connect(this.masterGain);

            this.sfxGain = this.ctx.createGain();
            this.sfxGain.gain.value = 0.6;
            this.sfxGain.connect(this.masterGain);

            this.isInitialized = true;
        } catch (e) {
            console.warn('Audio not supported:', e);
        }
    }

    /** Play a button click sound */
    playClick() {
        if (!this.isInitialized) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(800, this.ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(400, this.ctx.currentTime + 0.1);
        gain.gain.setValueAtTime(0.3, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.1);
        osc.connect(gain);
        gain.connect(this.sfxGain);
        osc.start();
        osc.stop(this.ctx.currentTime + 0.1);
    }

    /** Play rescue success chime */
    playRescue() {
        if (!this.isInitialized) return;
        const notes = [523, 659, 784, 1047]; // C5, E5, G5, C6
        notes.forEach((freq, i) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'sine';
            osc.frequency.value = freq;
            gain.gain.setValueAtTime(0, this.ctx.currentTime + i * 0.12);
            gain.gain.linearRampToValueAtTime(0.3, this.ctx.currentTime + i * 0.12 + 0.05);
            gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + i * 0.12 + 0.4);
            osc.connect(gain);
            gain.connect(this.sfxGain);
            osc.start(this.ctx.currentTime + i * 0.12);
            osc.stop(this.ctx.currentTime + i * 0.12 + 0.5);
        });
    }

    /** Play collision impact */
    playCollision() {
        if (!this.isInitialized) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(200, this.ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(50, this.ctx.currentTime + 0.15);
        gain.gain.setValueAtTime(0.4, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.15);
        osc.connect(gain);
        gain.connect(this.sfxGain);
        osc.start();
        osc.stop(this.ctx.currentTime + 0.2);
    }

    /** Play game over sound */
    playGameOver() {
        if (!this.isInitialized) return;
        const notes = [440, 370, 330, 262]; // A4 down to C4
        notes.forEach((freq, i) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.value = freq;
            gain.gain.setValueAtTime(0, this.ctx.currentTime + i * 0.3);
            gain.gain.linearRampToValueAtTime(0.3, this.ctx.currentTime + i * 0.3 + 0.05);
            gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + i * 0.3 + 0.5);
            osc.connect(gain);
            gain.connect(this.sfxGain);
            osc.start(this.ctx.currentTime + i * 0.3);
            osc.stop(this.ctx.currentTime + i * 0.3 + 0.6);
        });
    }

    /** Play victory fanfare */
    playVictory() {
        if (!this.isInitialized) return;
        const notes = [523, 659, 784, 1047, 1047]; // C5 E5 G5 C6 C6
        notes.forEach((freq, i) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'sine';
            osc.frequency.value = freq;
            const delay = i * 0.15;
            gain.gain.setValueAtTime(0, this.ctx.currentTime + delay);
            gain.gain.linearRampToValueAtTime(0.35, this.ctx.currentTime + delay + 0.05);
            gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + delay + 0.8);
            osc.connect(gain);
            gain.connect(this.sfxGain);
            osc.start(this.ctx.currentTime + delay);
            osc.stop(this.ctx.currentTime + delay + 0.9);
        });
    }

    /** Play warning/alarm beep */
    playWarning() {
        if (!this.isInitialized) return;
        for (let i = 0; i < 3; i++) {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'square';
            osc.frequency.value = 880;
            const t = this.ctx.currentTime + i * 0.2;
            gain.gain.setValueAtTime(0.15, t);
            gain.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
            osc.connect(gain);
            gain.connect(this.sfxGain);
            osc.start(t);
            osc.stop(t + 0.1);
        }
    }

    /** Start ambient background music (low drone) */
    startMusic() {
        if (!this.isInitialized) return;
        this.stopMusic();

        // Low ambient drone
        this.musicOsc = this.ctx.createOscillator();
        const lfo = this.ctx.createOscillator();
        const lfoGain = this.ctx.createGain();

        this.musicOsc.type = 'sine';
        this.musicOsc.frequency.value = 55; // A1

        lfo.type = 'sine';
        lfo.frequency.value = 0.15;
        lfoGain.gain.value = 8;

        lfo.connect(lfoGain);
        lfoGain.connect(this.musicOsc.frequency);

        this.musicOsc.connect(this.musicGain);
        this.musicOsc.start();
        lfo.start();

        this._musicLFO = lfo;
    }

    /** Stop background music */
    stopMusic() {
        if (this.musicOsc) {
            try { this.musicOsc.stop(); } catch (e) { }
            this.musicOsc = null;
        }
        if (this._musicLFO) {
            try { this._musicLFO.stop(); } catch (e) { }
            this._musicLFO = null;
        }
    }

    /** Set master volume (0-1) */
    setMasterVolume(v) {
        if (this.masterGain) this.masterGain.gain.value = v;
    }

    /** Set music volume (0-1) */
    setMusicVolume(v) {
        if (this.musicGain) this.musicGain.gain.value = v;
    }

    /** Set SFX volume (0-1) */
    setSfxVolume(v) {
        if (this.sfxGain) this.sfxGain.gain.value = v;
    }

    /** Toggle mute */
    toggleMute() {
        this.isMuted = !this.isMuted;
        if (this.masterGain) {
            this.masterGain.gain.value = this.isMuted ? 0 : 0.5;
        }
    }

    dispose() {
        this.stopMusic();
        if (this.ctx) {
            this.ctx.close();
        }
    }
}
