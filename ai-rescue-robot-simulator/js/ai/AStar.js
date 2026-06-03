/**
 * AStar.js — A* Search Algorithm
 * Combines actual cost g(n) and heuristic h(n) to find the optimal path.
 * f(n) = g(n) + h(n)
 * Optimal with admissible heuristic.
 * Time: O(b^d)  |  Space: O(b^d)
 */
import { MinHeap } from '../utils/Helpers.js';

export class AStar {
    constructor(grid) {
        this.grid = grid;
        this.name = 'AStar';
    }

    /**
     * Generator-based A* Search.
     * Uses Manhattan distance as an admissible heuristic.
     */
    *search(startX, startY, goalX, goalY) {
        const { grid } = this;
        const openSet = new MinHeap((a, b) => a.f - b.f);
        const visited = new Set();
        const parent = new Map();
        const gScore = new Map();

        const startKey = `${startX},${startY}`;
        const goalKey = `${goalX},${goalY}`;

        const hStart = grid.heuristicManhattan(startX, startY, goalX, goalY);
        gScore.set(startKey, 0);
        openSet.push({ x: startX, y: startY, f: hStart, g: 0 });
        parent.set(startKey, null);

        let nodesExplored = 0;
        const startTime = performance.now();

        while (!openSet.isEmpty) {
            const current = openSet.pop();
            const currentKey = `${current.x},${current.y}`;

            if (visited.has(currentKey)) continue;
            visited.add(currentKey);
            nodesExplored++;

            yield {
                type: 'explore',
                x: current.x,
                y: current.y,
                nodesExplored,
                queueSize: openSet.size,
                gScore: current.g,
                fScore: current.f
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
                if (visited.has(nKey)) continue;

                const tentativeG = current.g + 1; // Uniform cost = 1 per step
                const prevG = gScore.get(nKey);

                if (prevG === undefined || tentativeG < prevG) {
                    gScore.set(nKey, tentativeG);
                    parent.set(nKey, currentKey);
                    const h = grid.heuristicManhattan(n.x, n.y, goalX, goalY);
                    const f = tentativeG + h;
                    openSet.push({ x: n.x, y: n.y, f, g: tentativeG });

                    yield {
                        type: 'frontier',
                        x: n.x,
                        y: n.y,
                        nodesExplored,
                        queueSize: openSet.size,
                        gScore: tentativeG,
                        fScore: f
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
