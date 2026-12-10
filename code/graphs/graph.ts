// Graph representations, BFS, DFS.

export class Graph<T> {
  private adj = new Map<T, T[]>();
  constructor(private directed = false) {}

  addNode(v: T): void {
    if (!this.adj.has(v)) this.adj.set(v, []);
  }

  addEdge(u: T, v: T): void {
    this.addNode(u);
    this.addNode(v);
    (this.adj.get(u) as T[]).push(v);
    if (!this.directed) (this.adj.get(v) as T[]).push(u);
  }

  neighbors(v: T): T[] { return this.adj.get(v) ?? []; }
  nodes(): T[] { return [...this.adj.keys()]; }
  toMap(): Map<T, T[]> { return this.adj; }
}

export function bfs<T>(graph: Map<T, T[]>, start: T): T[] {
  const visited = new Set<T>([start]);
  const out: T[] = [];
  const q: T[] = [start];
  let head = 0;
  while (head < q.length) {
    const u = q[head++];
    out.push(u);
    for (const v of graph.get(u) ?? []) {
      if (!visited.has(v)) { visited.add(v); q.push(v); }
    }
  }
  return out;
}

export function shortestPathBFS<T>(graph: Map<T, T[]>, src: T, dst: T): number {
  if (src === dst) return 0;
  const visited = new Set<T>([src]);
  const q: Array<[T, number]> = [[src, 0]];
  let head = 0;
  while (head < q.length) {
    const [u, d] = q[head++];
    for (const v of graph.get(u) ?? []) {
      if (visited.has(v)) continue;
      if (v === dst) return d + 1;
      visited.add(v);
      q.push([v, d + 1]);
    }
  }
  return -1;
}

export function dfsRecursive<T>(
  graph: Map<T, T[]>,
  start: T,
  visited: Set<T> = new Set(),
  out: T[] = [],
): T[] {
  if (visited.has(start)) return out;
  visited.add(start);
  out.push(start);
  for (const v of graph.get(start) ?? []) dfsRecursive(graph, v, visited, out);
  return out;
}

export function dfsIterative<T>(graph: Map<T, T[]>, start: T): T[] {
  const visited = new Set<T>();
  const out: T[] = [];
  const st: T[] = [start];
  while (st.length) {
    const u = st.pop() as T;
    if (visited.has(u)) continue;
    visited.add(u);
    out.push(u);
    // reverse to preserve neighbor order
    const nbrs = graph.get(u) ?? [];
    for (let i = nbrs.length - 1; i >= 0; i--) if (!visited.has(nbrs[i])) st.push(nbrs[i]);
  }
  return out;
}

const DIRS = [[-1, 0], [1, 0], [0, -1], [0, 1]];

export function shortestPathInGrid(
  grid: number[][],
  sr: number,
  sc: number,
  tr: number,
  tc: number,
): number {
  const R = grid.length;
  const C = grid[0].length;
  if (grid[sr][sc] === 1 || grid[tr][tc] === 1) return -1;
  if (sr === tr && sc === tc) return 0;
  const visited: boolean[][] = Array.from({ length: R }, () => new Array(C).fill(false));
  visited[sr][sc] = true;
  const q: Array<[number, number, number]> = [[sr, sc, 0]];
  let head = 0;
  while (head < q.length) {
    const [r, c, d] = q[head++];
    for (const [dr, dc] of DIRS) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr < 0 || nr >= R || nc < 0 || nc >= C) continue;
      if (visited[nr][nc] || grid[nr][nc] === 1) continue;
      if (nr === tr && nc === tc) return d + 1;
      visited[nr][nc] = true;
      q.push([nr, nc, d + 1]);
    }
  }
  return -1;
}

export function numIslands(grid: string[][]): number {
  const R = grid.length;
  const C = grid[0].length;
  let count = 0;
  const dfs = (r: number, c: number): void => {
    if (r < 0 || r >= R || c < 0 || c >= C || grid[r][c] !== "1") return;
    grid[r][c] = "0";
    for (const [dr, dc] of DIRS) dfs(r + dr, c + dc);
  };
  for (let r = 0; r < R; r++) {
    for (let c = 0; c < C; c++) {
      if (grid[r][c] === "1") { count++; dfs(r, c); }
    }
  }
  return count;
}
