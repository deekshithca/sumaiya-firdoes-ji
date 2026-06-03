# AI Rescue Robot Simulator — Documentation

## 1. Problem Statement

In disaster scenarios such as earthquakes, rescue operations require intelligent navigation through hazardous environments to locate and rescue survivors. Traditional manual search methods are time-consuming and often inefficient. This project simulates an AI-powered rescue robot that uses various search algorithms to navigate a disaster zone, demonstrating the practical application of Artificial Intelligence search techniques studied in VTU 4th Semester AI curriculum.

The challenge is to build an intelligent agent (rescue robot) that can:
- Navigate a dynamically generated disaster environment
- Avoid obstacles (destroyed buildings, rubble, hazards)
- Locate survivors using different search algorithms
- Optimize rescue operations for time and path efficiency

## 2. Objectives

1. **Educational**: Demonstrate and visualize four fundamental AI search algorithms — BFS, DFS, Best-First Search, and A* Search
2. **Interactive**: Provide a hands-on game experience where students can observe algorithm behavior in real-time
3. **Comparative**: Enable side-by-side comparison of algorithm performance (nodes explored, path length, execution time)
4. **Engaging**: Create a professional-quality 3D game that makes learning AI concepts enjoyable
5. **Practical**: Show real-world applications of search algorithms in robotics and rescue operations

## 3. System Architecture

```
┌──────────────────────────────────────────────────────────┐
│                    AI RESCUE ROBOT SIMULATOR              │
├──────────────┬──────────────┬──────────────┬─────────────┤
│  Presentation│  Game Logic  │  AI Engine   │  Data Layer │
│    Layer     │    Layer     │    Layer     │             │
├──────────────┼──────────────┼──────────────┼─────────────┤
│ HTML5 Canvas │ Game Loop    │ BFS          │ localStorage│
│ CSS3 UI      │ State Machine│ DFS          │ Settings    │
│ HUD Overlay  │ Collision    │ Best-First   │ High Scores │
│ Three.js 3D  │ Detection   │ A* Search    │ Statistics  │
│ Minimap      │ Scoring      │ Grid System  │             │
│ Edu Panel    │ Timer        │ Visualizer   │             │
│ Analytics    │ Level Mgmt   │ Heuristics   │             │
└──────────────┴──────────────┴──────────────┴─────────────┘
```

### Module Dependency Flow:
```
main.js (Game Controller)
├── game/Engine.js      → Three.js renderer, camera, scene
├── game/World.js       → Procedural map generation
├── game/Robot.js       → Player robot model + movement
├── game/Survivor.js    → NPC survivors with effects
├── game/Lights.js      → Scene lighting
├── game/Effects.js     → Particle systems
├── ai/Grid.js          → 2D pathfinding grid
├── ai/BFS.js           → Breadth-First Search
├── ai/DFS.js           → Depth-First Search
├── ai/BestFirst.js     → Best-First Search
├── ai/AStar.js         → A* Search
├── ai/Visualizer.js    → 3D algorithm visualization
├── systems/InputManager.js    → WASD + mouse + touch
├── systems/LevelManager.js    → Level progression
├── systems/ScoreManager.js    → Scoring logic
├── systems/TimerManager.js    → Countdown timer
├── systems/AudioManager.js    → Web Audio synthesis
├── systems/StorageManager.js  → localStorage
├── ui/UIManager.js     → Screen management
├── ui/HUD.js           → In-game overlay
├── ui/EducationalPanel.js → Algorithm info
└── ui/Analytics.js     → Performance charts
```

## 4. AI Concepts Used

### 4.1 State Space Search
The disaster zone is represented as a **state space** where:
- **State**: Robot's current grid position (x, y)
- **Initial State**: Robot's starting position
- **Goal State**: Any survivor's position
- **Actions**: Move North, South, East, or West
- **Transition Model**: Moving to an adjacent walkable cell
- **Path Cost**: Number of steps taken

### 4.2 Graph Representation
The 2D grid is treated as an **unweighted graph** where:
- Each walkable cell is a **vertex** (V)
- Adjacent walkable cells are connected by **edges** (E)
- Obstacles create "walls" that remove edges

### 4.3 Heuristic Functions
- **Manhattan Distance**: h(n) = |x₁ - x₂| + |y₁ - y₂|
  - Admissible for 4-directional movement
  - Used by Best-First and A* algorithms
- **Euclidean Distance**: h(n) = √((x₁-x₂)² + (y₁-y₂)²)
  - Also admissible, provides tighter estimate

### 4.4 Informed vs Uninformed Search
- **Uninformed**: BFS and DFS — no knowledge of goal location
- **Informed**: Best-First and A* — use heuristic to guide search toward goal

## 5. Algorithm Explanations

### 5.1 Breadth-First Search (BFS)

**Strategy**: Explore all nodes at depth d before exploring nodes at depth d+1.

**Data Structure**: Queue (FIFO)

**Properties**:
- Complete: Yes (will always find a solution if one exists)
- Optimal: Yes (for unweighted graphs — finds shortest path)
- Time Complexity: O(V + E) where V = vertices, E = edges
- Space Complexity: O(V)

**Pseudocode**:
```
function BFS(start, goal):
    queue ← [start]
    visited ← {start}
    parent ← {start: null}

    while queue is not empty:
        current ← queue.dequeue()
        if current == goal:
            return reconstruct_path(parent, goal)
        for each neighbor of current:
            if neighbor not in visited:
                visited.add(neighbor)
                parent[neighbor] ← current
                queue.enqueue(neighbor)

    return "No path found"
```

### 5.2 Depth-First Search (DFS)

**Strategy**: Explore as far as possible along each branch before backtracking.

**Data Structure**: Stack (LIFO)

**Properties**:
- Complete: Yes (for finite graphs)
- Optimal: No (may find a longer path)
- Time Complexity: O(V + E)
- Space Complexity: O(V) worst case, O(bm) for depth-limited

**Pseudocode**:
```
function DFS(start, goal):
    stack ← [start]
    visited ← {}
    parent ← {start: null}

    while stack is not empty:
        current ← stack.pop()
        if current in visited: continue
        visited.add(current)
        if current == goal:
            return reconstruct_path(parent, goal)
        for each neighbor of current:
            if neighbor not in visited:
                parent[neighbor] ← current
                stack.push(neighbor)

    return "No path found"
```

### 5.3 Best-First Search (Greedy)

**Strategy**: Always expand the node that appears closest to the goal.

**Data Structure**: Priority Queue (Min-Heap), ordered by h(n)

**Properties**:
- Complete: Yes (for finite graphs)
- Optimal: No (greedy — may miss shorter paths)
- Time Complexity: O(b^m) worst case
- Space Complexity: O(b^m)

**Pseudocode**:
```
function BestFirst(start, goal):
    heap ← [(h(start, goal), start)]
    visited ← {}
    parent ← {start: null}

    while heap is not empty:
        (_, current) ← heap.pop_min()
        if current in visited: continue
        visited.add(current)
        if current == goal:
            return reconstruct_path(parent, goal)
        for each neighbor of current:
            if neighbor not in visited:
                parent[neighbor] ← current
                heap.push((h(neighbor, goal), neighbor))

    return "No path found"
```

### 5.4 A* Search

**Strategy**: Combines actual path cost g(n) with heuristic estimate h(n).

**Evaluation Function**: f(n) = g(n) + h(n)
- g(n) = actual cost from start to n
- h(n) = estimated cost from n to goal

**Data Structure**: Priority Queue (Min-Heap), ordered by f(n)

**Properties**:
- Complete: Yes
- Optimal: Yes (with admissible and consistent heuristic)
- Time Complexity: O(b^d) where d = solution depth
- Space Complexity: O(b^d)

**Pseudocode**:
```
function AStar(start, goal):
    heap ← [(h(start, goal), start)]
    visited ← {}
    parent ← {start: null}
    g_score ← {start: 0}

    while heap is not empty:
        (_, current) ← heap.pop_min()
        if current in visited: continue
        visited.add(current)
        if current == goal:
            return reconstruct_path(parent, goal)
        for each neighbor of current:
            tentative_g ← g_score[current] + 1
            if tentative_g < g_score.get(neighbor, ∞):
                g_score[neighbor] ← tentative_g
                f ← tentative_g + h(neighbor, goal)
                parent[neighbor] ← current
                heap.push((f, neighbor))

    return "No path found"
```

## 6. Algorithm Comparison

| Property | BFS | DFS | Best-First | A* |
|----------|-----|-----|------------|-----|
| Complete | ✅ Yes | ✅ Yes* | ✅ Yes* | ✅ Yes |
| Optimal | ✅ Yes | ❌ No | ❌ No | ✅ Yes |
| Time | O(V+E) | O(V+E) | O(b^m) | O(b^d) |
| Space | O(V) | O(V) | O(b^m) | O(b^d) |
| Uses Heuristic | ❌ No | ❌ No | ✅ Yes | ✅ Yes |
| Best For | Shortest path | Memory-limited | Quick estimate | Optimal path |

*In finite graphs

## 7. Advantages

1. **Interactive Learning**: Students understand algorithm behavior by watching them execute in real-time
2. **Visual Comparison**: Side-by-side comparison reveals why A* is preferred over BFS for informed search
3. **Real-World Context**: Rescue robotics provides a practical motivation for studying search algorithms
4. **Gamification**: Score system and levels motivate repeated practice and algorithm exploration
5. **No Installation Required**: Runs in any modern browser without plugins or backend
6. **Mobile Compatible**: Works on phones and tablets for learning on the go
7. **Data Persistence**: Analytics track performance improvement over time

## 8. Future Enhancements

1. **Dijkstra's Algorithm**: Add weighted graph support with varying terrain costs
2. **Bidirectional Search**: Search simultaneously from start and goal
3. **Iterative Deepening**: Combine DFS space efficiency with BFS completeness
4. **Genetic Algorithms**: Optimize multi-survivor rescue order using evolutionary approaches
5. **Reinforcement Learning**: Train the robot using Q-learning to develop optimal rescue strategies
6. **Multiplayer Mode**: Cooperative rescue with multiple robots
7. **Procedural Audio**: More sophisticated soundtrack generation
8. **AR Mode**: Use WebXR to project the rescue grid in augmented reality
9. **Custom Map Editor**: Let users design their own disaster zones
10. **Machine Learning Path Prediction**: Use neural networks to predict efficient paths

## 9. VTU Viva Questions and Answers

### Q1: What is Artificial Intelligence?
**A**: AI is the branch of computer science concerned with building systems that can perform tasks that normally require human intelligence. These include learning, reasoning, problem-solving, perception, and language understanding.

### Q2: What is a search algorithm in AI?
**A**: A search algorithm is a method for finding a path from an initial state to a goal state in a problem space. It systematically explores possible states (nodes) and transitions (edges) to find a solution.

### Q3: What is the difference between informed and uninformed search?
**A**: Uninformed (blind) search has no knowledge about the goal's location and explores systematically (e.g., BFS, DFS). Informed search uses heuristics — estimates of distance to the goal — to guide the search more efficiently (e.g., Best-First, A*).

### Q4: Explain BFS with an example.
**A**: BFS uses a queue to explore nodes level by level. Starting from node A, it first visits all neighbors of A, then all neighbors of those neighbors, and so on. In our game, BFS explores all cells at distance 1 from the robot, then distance 2, etc., guaranteeing the shortest path to a survivor.

### Q5: Why doesn't DFS guarantee the shortest path?
**A**: DFS uses a stack and goes as deep as possible before backtracking. It may find a long, winding path first, even if a shorter one exists. The first path found is not necessarily the shortest because DFS doesn't explore breadth-wise.

### Q6: What is a heuristic function?
**A**: A heuristic function h(n) is an estimate of the cost from node n to the goal. In our game, we use Manhattan distance h(n) = |x₁-x₂| + |y₁-y₂| which is the sum of horizontal and vertical distances.

### Q7: What does "admissible heuristic" mean?
**A**: An admissible heuristic never overestimates the true cost to reach the goal. Manhattan distance is admissible for 4-directional grid movement because the robot can't take diagonal shortcuts, so the actual cost is always ≥ the Manhattan distance.

### Q8: Explain A* search algorithm.
**A**: A* uses f(n) = g(n) + h(n) where g(n) is the actual cost from start to n, and h(n) is the estimated cost from n to the goal. It expands the node with the lowest f(n) value. With an admissible heuristic, A* is guaranteed to find the optimal (shortest) path.

### Q9: What is the difference between Best-First and A* search?
**A**: Best-First uses only h(n) — the estimated distance to goal — ignoring the path cost so far. A* uses f(n) = g(n) + h(n), considering both actual cost and estimate. This makes A* optimal while Best-First may find suboptimal paths.

### Q10: What is the time complexity of BFS?
**A**: O(V + E) where V is the number of vertices (grid cells) and E is the number of edges (connections between adjacent cells). In a grid of size n×n, V = n² and E ≤ 4n².

### Q11: What is the space complexity of A*?
**A**: O(b^d) where b is the branching factor and d is the depth of the optimal solution. In practice, A* keeps all generated nodes in memory for the open and closed sets.

### Q12: What is a state space?
**A**: A state space is the set of all possible states reachable from the initial state by any sequence of actions. In our game, the state space is all possible positions the robot can occupy on the grid.

### Q13: Define: Complete, Optimal, and Admissible.
**A**: **Complete**: An algorithm is complete if it is guaranteed to find a solution when one exists. **Optimal**: An algorithm is optimal if it finds the solution with the lowest cost. **Admissible**: A heuristic is admissible if it never overestimates the actual cost to reach the goal.

### Q14: What is the branching factor?
**A**: The branching factor (b) is the average number of successors per node. In a 4-directional grid, the maximum branching factor is 4 (north, south, east, west), but obstacles reduce it.

### Q15: How does the priority queue work in A*?
**A**: A* uses a min-heap (priority queue) that always returns the node with the lowest f(n) value. This ensures the most promising node is expanded first. Insertion and extraction both take O(log n) time.

### Q16: What is graph search vs tree search?
**A**: Tree search doesn't track visited nodes and may revisit states, leading to infinite loops. Graph search maintains a visited/closed set to avoid re-expanding nodes. Our implementation uses graph search for efficiency.

### Q17: What is the role of the closed set in A*?
**A**: The closed set (visited set) stores all nodes that have been fully expanded. It prevents the algorithm from revisiting and re-expanding nodes, which would waste time and could lead to suboptimal paths.

### Q18: Compare BFS and DFS in terms of memory usage.
**A**: BFS stores all nodes at the current frontier level, which can be O(b^d). DFS only stores nodes along the current path, using O(bm) where m is the maximum depth. For large, shallow solutions, BFS uses more memory. For deep solutions, DFS is more memory-efficient.

### Q19: When would you choose BFS over A*?
**A**: BFS is preferred when: (1) no heuristic function is available, (2) the graph is unweighted and small, (3) you need guaranteed shortest path without implementing a heuristic, or (4) the solution is at a shallow depth.

### Q20: What is the Manhattan distance and why is it used?
**A**: Manhattan distance = |x₁-x₂| + |y₁-y₂|. Named after the grid-like street layout of Manhattan, NYC. It's used because it exactly matches the minimum number of grid steps needed when only horizontal and vertical moves are allowed.

### Q21: Explain the concept of an intelligent agent.
**A**: An intelligent agent perceives its environment through sensors and acts upon it through actuators. Our rescue robot is an intelligent agent that perceives the grid (environment), decides the next action using search algorithms (reasoning), and moves to rescue survivors (acting).

### Q22: What is the difference between local and global search?
**A**: Global search (BFS, A*) considers the entire search space to find the best solution. Local search (hill climbing, simulated annealing) only looks at nearby states and may get stuck in local optima. Our game uses global search algorithms.

### Q23: How would you handle weighted graphs in pathfinding?
**A**: For weighted graphs (e.g., different terrain costs), use Dijkstra's algorithm (A* without heuristic) or A* with g(n) reflecting actual accumulated cost. BFS only works for unweighted graphs.

### Q24: What is the significance of the evaluation function f(n) = g(n) + h(n)?
**A**: This function balances exploitation (g(n) — path cost so far) with exploration (h(n) — estimated remaining cost). Nodes with lower f(n) are more promising. This balance is what makes A* both complete and optimal.

### Q25: Explain the concept of consistency in heuristics.
**A**: A heuristic h is consistent (monotone) if for every node n and successor n': h(n) ≤ cost(n, n') + h(n'). Consistency implies admissibility. Manhattan distance is consistent for grid pathfinding. Consistent heuristics ensure A* never needs to re-open closed nodes.
