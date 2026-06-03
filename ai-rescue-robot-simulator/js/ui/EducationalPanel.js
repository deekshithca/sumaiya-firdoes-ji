/**
 * EducationalPanel.js — Live algorithm info display
 */
import { ALGORITHM_INFO } from '../utils/Constants.js';
import { formatNumber } from '../utils/Helpers.js';

export class EducationalPanel {
    constructor() {
        this.algoNameEl = document.getElementById('edu-algo-name');
        this.timeComplexEl = document.getElementById('edu-time-complex');
        this.spaceComplexEl = document.getElementById('edu-space-complex');
        this.nodesEl = document.getElementById('edu-nodes');
        this.pathLenEl = document.getElementById('edu-path-len');
        this.execTimeEl = document.getElementById('edu-exec-time');
        this.rescuedEl = document.getElementById('edu-rescued');
        this.descEl = document.getElementById('edu-description');
    }

    /** Update panel for selected algorithm */
    setAlgorithm(algoKey) {
        const info = ALGORITHM_INFO[algoKey];
        if (!info) return;

        if (this.algoNameEl) {
            this.algoNameEl.textContent = info.name;
            this.algoNameEl.style.color = info.cssColor;
        }
        if (this.timeComplexEl) this.timeComplexEl.textContent = info.timeComplexity;
        if (this.spaceComplexEl) this.spaceComplexEl.textContent = info.spaceComplexity;
        if (this.descEl) this.descEl.textContent = info.description;

        // Reset live stats
        this.updateNodes(0);
        this.updatePathLength(0);
        this.updateExecTime(0);
    }

    /** Update nodes explored (live) */
    updateNodes(count) {
        if (this.nodesEl) this.nodesEl.textContent = formatNumber(count);
    }

    /** Update path length */
    updatePathLength(len) {
        if (this.pathLenEl) this.pathLenEl.textContent = len;
    }

    /** Update execution time */
    updateExecTime(ms) {
        if (this.execTimeEl) this.execTimeEl.textContent = ms + ' ms';
    }

    /** Update rescue count */
    updateRescued(count) {
        if (this.rescuedEl) this.rescuedEl.textContent = count;
    }
}
