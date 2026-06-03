/**
 * Grid.js — 2D grid representation for AI pathfinding
 * Maps the 3D world to a searchable grid structure
 */
import { CELL } from '../utils/Constants.js';
import { manhattanDist, euclideanDist } from '../utils/Helpers.js';

export class Grid {
    constructor(width, height) {
        this.width = width;
        this.height = height;
        this.cells = [];
        this.survivorPositions = [];
        this.startPos = { x: 0, y: 0 };

        // Initialize empty grid
        for (let y = 0; y < height; y++) {
            this.cells[y] = [];
            for (let x = 0; x < width; x++) {
                this.cells[y][x] = CELL.EMPTY;
            }
        }
    }

    /** Set a cell value */
    set(x, y, value) {
        if (this.inBounds(x, y)) {
            this.cells[y][x] = value;
        }
    }

    /** Get a cell value */
    get(x, y) {
        if (this.inBounds(x, y)) {
            return this.cells[y][x];
        }
        return CELL.OBSTACLE;
    }

    /** Check if coordinates are in bounds */
    inBounds(x, y) {
        return x >= 0 && x < this.width && y >= 0 && y < this.height;
    }

    /** Check if a cell is walkable */
    isWalkable(x, y) {
        if (!this.inBounds(x, y)) return false;
        const cell = this.cells[y][x];
        return cell !== CELL.OBSTACLE && cell !== CELL.BUILDING &&
               cell !== CELL.HAZARD && cell !== CELL.TREE;
    }

    /** Get walkable neighbors (4-directional) */
    getNeighbors(x, y) {
        const dirs = [
            { x: 0, y: -1 },  // North
            { x: 1, y: 0 },   // East
            { x: 0, y: 1 },   // South
            { x: -1, y: 0 }   // West
        ];
        const neighbors = [];
        for (const d of dirs) {
            const nx = x + d.x;
            const ny = y + d.y;
            if (this.isWalkable(nx, ny)) {
                neighbors.push({ x: nx, y: ny });
            }
        }
        return neighbors;
    }

    /** Manhattan distance heuristic */
    heuristicManhattan(x1, y1, x2, y2) {
        return manhattanDist(x1, y1, x2, y2);
    }

    /** Euclidean distance heuristic */
    heuristicEuclidean(x1, y1, x2, y2) {
        return euclideanDist(x1, y1, x2, y2);
    }

    /** Find the nearest survivor position from a given point */
    findNearestSurvivor(fromX, fromY, rescued = new Set()) {
        let nearest = null;
        let minDist = Infinity;
        for (const s of this.survivorPositions) {
            const key = `${s.x},${s.y}`;
            if (rescued.has(key)) continue;
            const dist = manhattanDist(fromX, fromY, s.x, s.y);
            if (dist < minDist) {
                minDist = dist;
                nearest = s;
            }
        }
        return nearest;
    }

    /** Create a copy of the grid for algorithm visualization */
    clone() {
        const copy = new Grid(this.width, this.height);
        for (let y = 0; y < this.height; y++) {
            for (let x = 0; x < this.width; x++) {
                copy.cells[y][x] = this.cells[y][x];
            }
        }
        copy.survivorPositions = [...this.survivorPositions];
        copy.startPos = { ...this.startPos };
        return copy;
    }

    /** Get total walkable cells count */
    getWalkableCount() {
        let count = 0;
        for (let y = 0; y < this.height; y++) {
            for (let x = 0; x < this.width; x++) {
                if (this.isWalkable(x, y)) count++;
            }
        }
        return count;
    }

    /** Convert grid to string (for debugging) */
    toString() {
        const symbols = {
            [CELL.EMPTY]: '.',
            [CELL.OBSTACLE]: '#',
            [CELL.ROAD]: '.',
            [CELL.BUILDING]: 'B',
            [CELL.RUBBLE]: 'R',
            [CELL.HAZARD]: '!',
            [CELL.TREE]: 'T',
            [CELL.CHECKPOINT]: 'C',
            [CELL.SURVIVOR]: 'S',
            [CELL.START]: '@'
        };
        let str = '';
        for (let y = 0; y < this.height; y++) {
            for (let x = 0; x < this.width; x++) {
                str += symbols[this.cells[y][x]] || '?';
            }
            str += '\n';
        }
        return str;
    }
}
