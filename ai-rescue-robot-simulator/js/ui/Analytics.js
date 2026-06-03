/**
 * Analytics.js — Canvas 2D charts for algorithm performance comparison
 */
import { ALGORITHM, ALGORITHM_INFO } from '../utils/Constants.js';

export class Analytics {
    constructor(storageManager) {
        this.storage = storageManager;
    }

    /** Draw all charts using stored algorithm stats */
    drawAllCharts() {
        const stats = this.storage.getAlgorithmStats();
        this._drawBarChart('chart-nodes', stats, 'nodesExplored', 'Nodes Explored');
        this._drawBarChart('chart-path', stats, 'pathLength', 'Path Length');
        this._drawBarChart('chart-time', stats, 'execTime', 'Exec Time (ms)');
        this._drawEfficiencyChart('chart-efficiency', stats);
    }

    _drawBarChart(canvasId, stats, field, label) {
        const canvas = document.getElementById(canvasId);
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        const w = canvas.width;
        const h = canvas.height;

        ctx.clearRect(0, 0, w, h);

        // Background
        ctx.fillStyle = 'rgba(10, 10, 26, 0.8)';
        ctx.fillRect(0, 0, w, h);

        const algorithms = [ALGORITHM.BFS, ALGORITHM.DFS, ALGORITHM.BEST_FIRST, ALGORITHM.A_STAR];
        const averages = algorithms.map(algo => {
            const data = stats[algo] || [];
            if (data.length === 0) return 0;
            const sum = data.reduce((acc, d) => acc + (parseFloat(d[field]) || 0), 0);
            return sum / data.length;
        });

        const maxVal = Math.max(...averages, 1);
        const barWidth = (w - 80) / algorithms.length;
        const barGap = 10;
        const startX = 50;
        const chartHeight = h - 60;

        // Draw axes
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(startX, 10);
        ctx.lineTo(startX, chartHeight + 10);
        ctx.lineTo(w - 10, chartHeight + 10);
        ctx.stroke();

        // Draw grid lines
        for (let i = 0; i <= 4; i++) {
            const y = 10 + (chartHeight / 4) * i;
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
            ctx.beginPath();
            ctx.moveTo(startX, y);
            ctx.lineTo(w - 10, y);
            ctx.stroke();

            // Labels
            ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
            ctx.font = '9px Inter';
            ctx.textAlign = 'right';
            const val = Math.round(maxVal * (1 - i / 4));
            ctx.fillText(val.toString(), startX - 5, y + 3);
        }

        // Draw bars
        algorithms.forEach((algo, i) => {
            const info = ALGORITHM_INFO[algo];
            const value = averages[i];
            const barH = (value / maxVal) * chartHeight;
            const x = startX + i * barWidth + barGap;
            const y = 10 + chartHeight - barH;

            // Gradient bar
            const gradient = ctx.createLinearGradient(x, y, x, y + barH);
            gradient.addColorStop(0, info.cssColor);
            gradient.addColorStop(1, info.cssColor + '40');
            ctx.fillStyle = gradient;
            ctx.fillRect(x, y, barWidth - barGap * 2, barH);

            // Glow effect
            ctx.shadowColor = info.cssColor;
            ctx.shadowBlur = 8;
            ctx.fillRect(x, y, barWidth - barGap * 2, 2);
            ctx.shadowBlur = 0;

            // Value on top
            ctx.fillStyle = info.cssColor;
            ctx.font = 'bold 10px JetBrains Mono';
            ctx.textAlign = 'center';
            ctx.fillText(
                Math.round(value).toString(),
                x + (barWidth - barGap * 2) / 2,
                y - 5
            );

            // Label at bottom
            ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
            ctx.font = '10px Orbitron';
            ctx.fillText(
                info.shortName,
                x + (barWidth - barGap * 2) / 2,
                chartHeight + 28
            );
        });

        // No data message
        if (averages.every(v => v === 0)) {
            ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
            ctx.font = '14px Inter';
            ctx.textAlign = 'center';
            ctx.fillText('No data yet — play some missions!', w / 2, h / 2);
        }
    }

    _drawEfficiencyChart(canvasId, stats) {
        const canvas = document.getElementById(canvasId);
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        const w = canvas.width;
        const h = canvas.height;

        ctx.clearRect(0, 0, w, h);
        ctx.fillStyle = 'rgba(10, 10, 26, 0.8)';
        ctx.fillRect(0, 0, w, h);

        const algorithms = [ALGORITHM.BFS, ALGORITHM.DFS, ALGORITHM.BEST_FIRST, ALGORITHM.A_STAR];
        const centerX = w / 2;
        const centerY = h / 2 + 10;
        const radius = Math.min(w, h) / 2 - 40;

        // Radar chart
        const numAxes = 3; // nodes, path, time
        const labels = ['Nodes', 'Path', 'Time'];

        // Draw radar background
        for (let ring = 1; ring <= 4; ring++) {
            const r = (radius / 4) * ring;
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
            ctx.beginPath();
            for (let i = 0; i <= numAxes; i++) {
                const angle = (Math.PI * 2 / numAxes) * i - Math.PI / 2;
                const x = centerX + Math.cos(angle) * r;
                const y = centerY + Math.sin(angle) * r;
                if (i === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            }
            ctx.stroke();
        }

        // Draw axes
        for (let i = 0; i < numAxes; i++) {
            const angle = (Math.PI * 2 / numAxes) * i - Math.PI / 2;
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
            ctx.beginPath();
            ctx.moveTo(centerX, centerY);
            ctx.lineTo(
                centerX + Math.cos(angle) * radius,
                centerY + Math.sin(angle) * radius
            );
            ctx.stroke();

            // Axis labels
            ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
            ctx.font = '10px Orbitron';
            ctx.textAlign = 'center';
            ctx.fillText(
                labels[i],
                centerX + Math.cos(angle) * (radius + 18),
                centerY + Math.sin(angle) * (radius + 18)
            );
        }

        // Draw data for each algorithm
        algorithms.forEach(algo => {
            const info = ALGORITHM_INFO[algo];
            const data = stats[algo] || [];
            if (data.length === 0) return;

            const avgNodes = data.reduce((s, d) => s + (d.nodesExplored || 0), 0) / data.length;
            const avgPath = data.reduce((s, d) => s + (d.pathLength || 0), 0) / data.length;
            const avgTime = data.reduce((s, d) => s + (parseFloat(d.execTime) || 0), 0) / data.length;

            // Normalize to 0-1 (inverse — lower is better)
            const maxNodes = 500, maxPath = 100, maxTime = 50;
            const values = [
                1 - Math.min(avgNodes / maxNodes, 1),
                1 - Math.min(avgPath / maxPath, 1),
                1 - Math.min(avgTime / maxTime, 1)
            ];

            ctx.strokeStyle = info.cssColor;
            ctx.fillStyle = info.cssColor + '20';
            ctx.lineWidth = 2;
            ctx.beginPath();
            for (let i = 0; i <= numAxes; i++) {
                const idx = i % numAxes;
                const angle = (Math.PI * 2 / numAxes) * idx - Math.PI / 2;
                const r = values[idx] * radius;
                const x = centerX + Math.cos(angle) * r;
                const y = centerY + Math.sin(angle) * r;
                if (i === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            }
            ctx.fill();
            ctx.stroke();
        });

        // Legend
        const legendY = h - 20;
        algorithms.forEach((algo, i) => {
            const info = ALGORITHM_INFO[algo];
            const x = 10 + i * 95;
            ctx.fillStyle = info.cssColor;
            ctx.fillRect(x, legendY, 10, 10);
            ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
            ctx.font = '9px Inter';
            ctx.textAlign = 'left';
            ctx.fillText(info.shortName, x + 14, legendY + 9);
        });

        if (Object.keys(stats).length === 0) {
            ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
            ctx.font = '14px Inter';
            ctx.textAlign = 'center';
            ctx.fillText('No data yet — play some missions!', w / 2, h / 2);
        }
    }
}
