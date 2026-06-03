/**
 * DFS.js — Depth-First Search Algorithm
 * Explores as far as possible along each branch before backtracking.
 * Does NOT guarantee shortest path.
 * Time: O(V + E)  |  Space: O(V)
 */

export class DFS {
    constructor(grid) {
        this.grid = grid;
        this.name = 'DFS';
    }

    /**
     * Generator-based DFS for step-by-step visualization.
     * Uses iterative approach with stack for consistency.
     */
    *search(startX, startY, goalX, goalY) {
        const { grid } = this;
        const visited = new Set();
        const parent = new Map();
        const stack = [];

        const startKey = `${startX},${startY}`;
        const goalKey = `${goalX},${goalY}`;

        stack.push({ x: startX, y: startY });
        parent.set(startKey, null);

        let nodesExplored = 0;
        const startTime = performance.now();

        while (stack.length > 0) {
            const current = stack.pop();
            const currentKey = `${current.x},${current.y}`;

            if (visited.has(currentKey)) continue;
            visited.add(currentKey);
            nodesExplored++;

            // Yield exploration step
            yield {
                type: 'explore',
                x: current.x,
                y: current.y,
                nodesExplored,
                queueSize: stack.length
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

            // Expand neighbors (reverse order so left-most is explored first)
            const neighbors = grid.getNeighbors(current.x, current.y).reverse();
            for (const n of neighbors) {
                const nKey = `${n.x},${n.y}`;
                if (!visited.has(nKey)) {
                    if (!parent.has(nKey)) {
                        parent.set(nKey, currentKey);
                    }
                    stack.push(n);

                    yield {
                        type: 'frontier',
                        x: n.x,
                        y: n.y,
                        nodesExplored,
                        queueSize: stack.length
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
