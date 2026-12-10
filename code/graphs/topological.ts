// Topological sort — Kahn's + DFS-based.

export function topoSortKahn(n: number, edges: Array<[number, number]>): number[] {
  const adj: number[][] = Array.from({ length: n }, () => [] as number[]);
  const inDeg = new Array<number>(n).fill(0);
  for (const [u, v] of edges) {
    adj[u].push(v);
    inDeg[v]++;
  }
  const q: number[] = [];
  let head = 0;
  for (let i = 0; i < n; i++) if (inDeg[i] === 0) q.push(i);
  const out: number[] = [];
  while (head < q.length) {
    const u = q[head++];
    out.push(u);
    for (const v of adj[u]) if (--inDeg[v] === 0) q.push(v);
  }
  return out.length === n ? out : [];
}

export function topoSortDFS(n: number, edges: Array<[number, number]>): number[] | null {
  const adj: number[][] = Array.from({ length: n }, () => [] as number[]);
  for (const [u, v] of edges) adj[u].push(v);
  const color = new Array<number>(n).fill(0); // 0=unvisited, 1=in-progress, 2=done
  const out: number[] = [];
  let cycle = false;
  const dfs = (u: number): void => {
    color[u] = 1;
    for (const v of adj[u]) {
      if (color[v] === 1) { cycle = true; return; }
      if (color[v] === 0) { dfs(v); if (cycle) return; }
    }
    color[u] = 2;
    out.push(u);
  };
  for (let i = 0; i < n && !cycle; i++) if (color[i] === 0) dfs(i);
  return cycle ? null : out.reverse();
}
