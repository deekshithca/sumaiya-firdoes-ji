/**
 * Constants.js — Central configuration for AI Rescue Robot Simulator
 * All game-wide constants, level configs, colors, and tuning values.
 */

// ─── Cell Types ───
export const CELL = {
    EMPTY: 0,
    OBSTACLE: 1,
    ROAD: 2,
    BUILDING: 3,
    RUBBLE: 4,
    HAZARD: 5,
    TREE: 6,
    CHECKPOINT: 7,
    SURVIVOR: 8,
    START: 9
};

// ─── Game States ───
export const STATE = {
    MENU: 'MENU',
    PLAYING: 'PLAYING',
    PAUSED: 'PAUSED',
    GAME_OVER: 'GAME_OVER',
    VICTORY: 'VICTORY',
    LEVEL_SELECT: 'LEVEL_SELECT',
    ANALYTICS: 'ANALYTICS',
    SETTINGS: 'SETTINGS'
};

// ─── AI Algorithms ───
export const ALGORITHM = {
    BFS: 'BFS',
    DFS: 'DFS',
    BEST_FIRST: 'BEST_FIRST',
    A_STAR: 'A_STAR'
};

export const ALGORITHM_INFO = {
    [ALGORITHM.BFS]: {
        name: 'Breadth-First Search',
        shortName: 'BFS',
        timeComplexity: 'O(V + E)',
        spaceComplexity: 'O(V)',
        description: 'Explores all nodes at the present depth before moving to nodes at the next depth level. Guarantees shortest path in unweighted graphs.',
        color: 0x00BFFF,
        cssColor: '#00BFFF'
    },
    [ALGORITHM.DFS]: {
        name: 'Depth-First Search',
        shortName: 'DFS',
        timeComplexity: 'O(V + E)',
        spaceComplexity: 'O(V)',
        description: 'Explores as far as possible along each branch before backtracking. Does NOT guarantee shortest path.',
        color: 0xFF6B35,
        cssColor: '#FF6B35'
    },
    [ALGORITHM.BEST_FIRST]: {
        name: 'Best-First Search',
        shortName: 'Best-First',
        timeComplexity: 'O(b^m)',
        spaceComplexity: 'O(b^m)',
        description: 'Selects the node closest to the goal using a heuristic function. Fast but not always optimal.',
        color: 0xFFD700,
        cssColor: '#FFD700'
    },
    [ALGORITHM.A_STAR]: {
        name: 'A* Search',
        shortName: 'A*',
        timeComplexity: 'O(b^d)',
        spaceComplexity: 'O(b^d)',
        description: 'Combines actual cost g(n) and heuristic h(n) to find the optimal path efficiently. Optimal with admissible heuristic.',
        color: 0x00FF88,
        cssColor: '#00FF88'
    }
};

// ─── Level Configurations ───
export const LEVELS = [
    {
        id: 1,
        name: 'First Response',
        description: 'Small disaster area — learn the basics',
        gridSize: 15,
        survivors: 3,
        timeLimit: 120,
        obstaclePercent: 0.2,
        hasDynamicObstacles: false,
        buildingCount: 8,
        rubbleCount: 10,
        treeCount: 5,
        hazardCount: 0,
        starThresholds: [800, 1500, 2500]
    },
    {
        id: 2,
        name: 'Urban Search',
        description: 'Medium disaster area — more obstacles',
        gridSize: 20,
        survivors: 5,
        timeLimit: 150,
        obstaclePercent: 0.25,
        hasDynamicObstacles: false,
        buildingCount: 15,
        rubbleCount: 18,
        treeCount: 8,
        hazardCount: 2,
        starThresholds: [1500, 3000, 5000]
    },
    {
        id: 3,
        name: 'Critical Zone',
        description: 'Large disaster area — many survivors',
        gridSize: 28,
        survivors: 10,
        timeLimit: 200,
        obstaclePercent: 0.28,
        hasDynamicObstacles: false,
        buildingCount: 25,
        rubbleCount: 30,
        treeCount: 12,
        hazardCount: 5,
        starThresholds: [3000, 6000, 10000]
    },
    {
        id: 4,
        name: 'Shifting Ruins',
        description: 'Dynamic obstacles — adapt or fail',
        gridSize: 22,
        survivors: 7,
        timeLimit: 180,
        obstaclePercent: 0.22,
        hasDynamicObstacles: true,
        dynamicInterval: 8,
        buildingCount: 12,
        rubbleCount: 20,
        treeCount: 6,
        hazardCount: 8,
        starThresholds: [2500, 5000, 8000]
    },
    {
        id: 5,
        name: 'Mega City Rescue',
        description: 'Complex city — ultimate challenge',
        gridSize: 32,
        survivors: 12,
        timeLimit: 240,
        obstaclePercent: 0.3,
        hasDynamicObstacles: true,
        dynamicInterval: 6,
        buildingCount: 35,
        rubbleCount: 40,
        treeCount: 15,
        hazardCount: 10,
        starThresholds: [5000, 10000, 18000]
    }
];

// ─── Scoring ───
export const SCORE = {
    SURVIVOR_RESCUED: 500,
    TIME_BONUS_PER_SECOND: 10,
    PATH_EFFICIENCY_BONUS: 200,
    FEW_NODES_BONUS: 150,
    COLLISION_PENALTY: -50,
    WASTED_MOVE_PENALTY: -10,
    TIME_PENALTY_PER_SECOND: -5
};

// ─── Colors (Three.js hex) ───
export const COLORS = {
    GROUND: 0xe0e8f0,
    ROAD: 0xc0c8d0,
    ROAD_LINE: 0xffffff,
    BUILDING: 0xa0a8b0,
    BUILDING_DAMAGED: 0x9098a0,
    RUBBLE: 0xb0a090,
    TREE_TRUNK: 0x8a6a40,
    TREE_LEAVES: 0x4a9a4a,
    HAZARD: 0xff5555,
    ROBOT_BODY: 0x0077cc,
    ROBOT_ACCENT: 0x00bb99,
    ROBOT_EYE: 0x00ccff,
    SURVIVOR: 0xff7700,
    SURVIVOR_GLOW: 0xff9900,
    CHECKPOINT: 0x00cc66,
    FOG: 0xd0d8e0,
    SKY: 0xeef4f8,

    // Visualization
    VIS_EXPLORED: 0x0077cc,
    VIS_FRONTIER: 0xffaa00,
    VIS_PATH: 0x00aa55,
    VIS_CURRENT: 0xcc00cc,
    VIS_START: 0x00aa00,
    VIS_GOAL: 0xcc2222,

    // Emergency lights
    EMERGENCY_RED: 0xff0000,
    EMERGENCY_BLUE: 0x0044ff
};

// ─── Grid / World ───
export const TILE_SIZE = 2;        // World units per grid cell
export const WALL_HEIGHT = 3;      // Building wall height
export const ROBOT_SPEED = 6;      // Units per second
export const ROBOT_SIZE = 0.6;     // Robot collision radius
export const AI_STEP_DELAY = 50;   // ms between AI visualization steps
export const AI_MOVE_SPEED = 8;    // Robot speed when AI-controlled

// ─── Camera ───
export const CAMERA = {
    FOV: 60,
    NEAR: 0.1,
    FAR: 500,
    OFFSET_Y: 12,
    OFFSET_Z: 10,
    LOOK_DOWN_ANGLE: -0.8
};

// ─── Audio ───
export const AUDIO = {
    MASTER_VOLUME: 0.5,
    MUSIC_VOLUME: 0.3,
    SFX_VOLUME: 0.6
};

// ─── Mobile ───
export const MOBILE_BREAKPOINT = 768;
export const TOUCH_JOYSTICK_SIZE = 120;
