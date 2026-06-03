/**
 * BFS.js — Breadth-First Search Algorithm
 * Explores all nodes at the present depth before moving to the next depth level.
 * Guarantees shortest path in unweighted graphs.
 * Time: O(V + E)  |  Space: O(V)
 */

export class BFS {
    constructor(grid) {
        this.grid = grid;
        this.name = 'BFS';
    }

    /**
     * Generator-based BFS for step-by-step visualization.
     * Yields { type, x, y, path?, done? } at each step.
     */
    *search(startX, startY, goalX, goalY) {
        const { grid } = this;
        const visited = new Set();
        const parent = new Map();
        const queue = [];

        const startKey = `${startX},${startY}`;
        const goalKey = `${goalX},${goalY}`;

        queue.push({ x: startX, y: startY });
        visited.add(startKey);
        parent.set(startKey, null);

        let nodesExplored = 0;
        const startTime = performance.now();

        while (queue.length > 0) {
            const current = queue.shift();
            const currentKey = `${current.x},${current.y}`;
            nodesExplored++;

            // Yield exploration step
            yield {
                type: 'explore',
                x: current.x,
                y: current.y,
                nodesExplored,
                queueSize: queue.length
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
                    visited.add(nKey);
                    parent.set(nKey, currentKey);
                    queue.push(n);

                    // Yield frontier step
                    yield {
                        type: 'frontier',
                        x: n.x,
                        y: n.y,
                        nodesExplored,
                        queueSize: queue.length
                    };
                }
            }
        }

        // No path found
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

    /**
     * Run BFS instantly (no visualization) — returns result object
     */
    searchInstant(startX, startY, goalX, goalY) {
        const gen = this.search(startX, startY, goalX, goalY);
        let result;
        while (true) {
            const { value, done } = gen.next();
            if (value && value.type === 'done') {
                result = value;
                break;
            }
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
