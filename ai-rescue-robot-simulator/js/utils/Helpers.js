/**
 * Helpers.js — Utility functions for AI Rescue Robot Simulator
 */

/** Linear interpolation */
export function lerp(a, b, t) {
    return a + (b - a) * t;
}

/** Clamp value between min and max */
export function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
}

/** Random integer in range [min, max] inclusive */
export function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

/** Random float in range [min, max) */
export function randFloat(min, max) {
    return Math.random() * (max - min) + min;
}

/** Manhattan distance between two grid points */
export function manhattanDist(x1, y1, x2, y2) {
    return Math.abs(x1 - x2) + Math.abs(y1 - y2);
}

/** Euclidean distance */
export function euclideanDist(x1, y1, x2, y2) {
    return Math.sqrt((x1 - x2) ** 2 + (y1 - y2) ** 2);
}

/** Shuffle array in place (Fisher-Yates) */
export function shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
}

/** Ease out cubic */
export function easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
}

/** Ease in out cubic */
export function easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

/** Ease out elastic */
export function easeOutElastic(t) {
    const c4 = (2 * Math.PI) / 3;
    return t === 0 ? 0 : t === 1 ? 1 :
        Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * c4) + 1;
}

/** Convert grid coordinates to world position */
export function gridToWorld(gx, gy, tileSize) {
    return {
        x: gx * tileSize + tileSize / 2,
        z: gy * tileSize + tileSize / 2
    };
}

/** Convert world position to grid coordinates */
export function worldToGrid(wx, wz, tileSize) {
    return {
        x: Math.floor(wx / tileSize),
        y: Math.floor(wz / tileSize)
    };
}

/** Format time in MM:SS */
export function formatTime(seconds) {
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}

/** Format number with commas */
export function formatNumber(n) {
    return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

/** Detect mobile device */
export function isMobile() {
    return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)
        || window.innerWidth <= 768;
}

/** Debounce function */
export function debounce(fn, ms) {
    let timer;
    return (...args) => {
        clearTimeout(timer);
        timer = setTimeout(() => fn(...args), ms);
    };
}

/** Create a seeded random number generator */
export function seededRNG(seed) {
    let s = seed;
    return function () {
        s = (s * 16807 + 0) % 2147483647;
        return (s - 1) / 2147483646;
    };
}

/** Priority Queue (min-heap) for search algorithms */
export class MinHeap {
    constructor(compareFn = (a, b) => a.priority - b.priority) {
        this.data = [];
        this.compare = compareFn;
    }

    get size() { return this.data.length; }
    get isEmpty() { return this.data.length === 0; }

    push(item) {
        this.data.push(item);
        this._bubbleUp(this.data.length - 1);
    }

    pop() {
        if (this.isEmpty) return null;
        const top = this.data[0];
        const last = this.data.pop();
        if (this.data.length > 0) {
            this.data[0] = last;
            this._sinkDown(0);
        }
        return top;
    }

    peek() {
        return this.data[0] || null;
    }

    _bubbleUp(i) {
        while (i > 0) {
            const parent = (i - 1) >> 1;
            if (this.compare(this.data[i], this.data[parent]) < 0) {
                [this.data[i], this.data[parent]] = [this.data[parent], this.data[i]];
                i = parent;
            } else break;
        }
    }

    _sinkDown(i) {
        const n = this.data.length;
        while (true) {
            let smallest = i;
            const left = 2 * i + 1;
            const right = 2 * i + 2;
            if (left < n && this.compare(this.data[left], this.data[smallest]) < 0) smallest = left;
            if (right < n && this.compare(this.data[right], this.data[smallest]) < 0) smallest = right;
            if (smallest !== i) {
                [this.data[i], this.data[smallest]] = [this.data[smallest], this.data[i]];
                i = smallest;
            } else break;
        }
    }
}
