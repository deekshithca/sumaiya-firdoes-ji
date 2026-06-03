/**
 * BestFirst.js — Greedy Best-First Search Algorithm
 * Selects the node closest to the goal using a heuristic.
 * Fast but not always optimal.
 * Time: O(b^m)  |  Space: O(b^m)
 */
import { MinHeap } from '../utils/Helpers.js';

export class BestFirst {
    constructor(grid) {
        this.grid = grid;
        this.name = 'BestFirst';
    }

    /**
     * Generator-based Best-First Search.
     * Uses Manhattan distance as the heuristic.
     */
    *search(startX, startY, goalX, goalY) {
        const { grid } = this;
        const visited = new Set();
        const parent = new Map();
        const heap = new MinHeap((a, b) => a.priority - b.priority);

        const startKey = `${startX},${startY}`;
        const goalKey = `${goalX},${goalY}`;

        const h = grid.heuristicManhattan(startX, startY, goalX, goalY);
        heap.push({ x: startX, y: startY, priority: h });
        parent.set(startKey, null);

        let nodesExplored = 0;
        const startTime = performance.now();

        while (!heap.isEmpty) {
            const current = heap.pop();
            const currentKey = `${current.x},${current.y}`;

            if (visited.has(currentKey)) continue;
            visited.add(currentKey);
            nodesExplored++;

            yield {
                type: 'explore',
                x: current.x,
                y: current.y,
                nodesExplored,
                queueSize: heap.size
            };

            // Goal reached
            if (currentKey === goalKey) {
                const path = this._reconstructPath(parent, goalKey);
                const execTime = performance.now() - startTime;
                yield {
                    type: 'done',
                    found: true,
                    path,
                    nodesExplored,
                    pathLength: path.length,
                    execTime: execTime.toFixed(2)
                };
                return;
            }

            // Expand neighbors
            const neighbors = grid.getNeighbors(current.x, current.y);
            for (const n of neighbors) {
                const nKey = `${n.x},${n.y}`;
                if (!visited.has(nKey)) {
                    if (!parent.has(nKey)) {
                        parent.set(nKey, currentKey);
                    }
                    const hScore = grid.heuristicManhattan(n.x, n.y, goalX, goalY);
                    heap.push({ x: n.x, y: n.y, priority: hScore });

                    yield {
                        type: 'frontier',
                        x: n.x,
                        y: n.y,
                        nodesExplored,
                        queueSize: heap.size
                    };
                }
            }
        }

        const execTime = performance.now() - startTime;
        yield {
            type: 'done',
            found: false,
            path: [],
            nodesExplored,
            pathLength: 0,
            execTime: execTime.toFixed(2)
        };
    }

    searchInstant(startX, startY, goalX, goalY) {
        const gen = this.search(startX, startY, goalX, goalY);
        let result;
        while (true) {
            const { value, done } = gen.next();
            if (value && value.type === 'done') { result = value; break; }
            if (done) break;
        }
        return result || { found: false, path: [], nodesExplored: 0, pathLength: 0, execTime: '0' };
    }

    _reconstructPath(parent, goalKey) {
        const path = [];
        let current = goalKey;
        while (current !== null) {
            const [x, y] = current.split(',').map(Number);
            path.unshift({ x, y });
            current = parent.get(current);
        }
        return path;
    }
}
