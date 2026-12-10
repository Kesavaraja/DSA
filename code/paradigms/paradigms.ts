// Greedy, DP, Backtracking reference implementations.

// ── Greedy

export function maxNonOverlapping(intervals: Array<[number, number]>): number {
  intervals.sort((a, b) => a[1] - b[1]);
  let count = 0;
  let lastEnd = -Infinity;
  for (const [s, e] of intervals) {
    if (s >= lastEnd) { count++; lastEnd = e; }
  }
  return count;
}

export function canJump(nums: number[]): boolean {
  let reach = 0;
  for (let i = 0; i < nums.length; i++) {
    if (i > reach) return false;
    if (i + nums[i] > reach) reach = i + nums[i];
  }
  return true;
}

export function canCompleteCircuit(gas: number[], cost: number[]): number {
  let total = 0;
  let tank = 0;
  let start = 0;
  for (let i = 0; i < gas.length; i++) {
    const diff = gas[i] - cost[i];
    total += diff;
    tank += diff;
    if (tank < 0) { start = i + 1; tank = 0; }
  }
  return total >= 0 ? start : -1;
}

// ── DP

export function climbStairs(n: number): number {
  if (n <= 2) return n;
  let a = 1;
  let b = 2;
  for (let i = 3; i <= n; i++) [a, b] = [b, a + b];
  return b;
}

export function rob(nums: number[]): number {
  let prev = 0;
  let cur = 0;
  for (const x of nums) [prev, cur] = [cur, Math.max(cur, prev + x)];
  return cur;
}

export function lcs(s1: string, s2: string): number {
  const n = s1.length;
  const m = s2.length;
  const dp: number[][] = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = 1; i <= n; i++) {
    for (let j = 1; j <= m; j++) {
      dp[i][j] = s1[i - 1] === s2[j - 1]
        ? dp[i - 1][j - 1] + 1
        : Math.max(dp[i - 1][j], dp[i][j - 1]);
    }
  }
  return dp[n][m];
}

export function editDistance(a: string, b: string): number {
  const n = a.length;
  const m = b.length;
  const dp: number[][] = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = 0; i <= n; i++) dp[i][0] = i;
  for (let j = 0; j <= m; j++) dp[0][j] = j;
  for (let i = 1; i <= n; i++) {
    for (let j = 1; j <= m; j++) {
      dp[i][j] = a[i - 1] === b[j - 1]
        ? dp[i - 1][j - 1]
        : 1 + Math.min(dp[i - 1][j - 1], dp[i - 1][j], dp[i][j - 1]);
    }
  }
  return dp[n][m];
}

export function knapsack01(weights: number[], values: number[], capacity: number): number {
  const dp = new Array<number>(capacity + 1).fill(0);
  for (let i = 0; i < weights.length; i++) {
    for (let w = capacity; w >= weights[i]; w--) {
      dp[w] = Math.max(dp[w], dp[w - weights[i]] + values[i]);
    }
  }
  return dp[capacity];
}

export function coinChange(coins: number[], amount: number): number {
  const dp = new Array<number>(amount + 1).fill(Infinity);
  dp[0] = 0;
  for (let a = 1; a <= amount; a++) {
    for (const c of coins) {
      if (c <= a && dp[a - c] + 1 < dp[a]) dp[a] = dp[a - c] + 1;
    }
  }
  return dp[amount] === Infinity ? -1 : dp[amount];
}

// ── Backtracking

export function subsets<T>(items: T[]): T[][] {
  const res: T[][] = [];
  const path: T[] = [];
  const dfs = (start: number): void => {
    res.push([...path]);
    for (let i = start; i < items.length; i++) {
      path.push(items[i]);
      dfs(i + 1);
      path.pop();
    }
  };
  dfs(0);
  return res;
}

export function permutations<T>(items: T[]): T[][] {
  const res: T[][] = [];
  const used = new Array<boolean>(items.length).fill(false);
  const path: T[] = [];
  const dfs = (): void => {
    if (path.length === items.length) { res.push([...path]); return; }
    for (let i = 0; i < items.length; i++) {
      if (used[i]) continue;
      used[i] = true; path.push(items[i]);
      dfs();
      path.pop(); used[i] = false;
    }
  };
  dfs();
  return res;
}

export function combinationSum(cands: number[], target: number): number[][] {
  const res: number[][] = [];
  const path: number[] = [];
  cands.sort((a, b) => a - b);
  const dfs = (start: number, remain: number): void => {
    if (remain === 0) { res.push([...path]); return; }
    if (remain < 0) return;
    for (let i = start; i < cands.length; i++) {
      path.push(cands[i]);
      dfs(i, remain - cands[i]);
      path.pop();
    }
  };
  dfs(0, target);
  return res;
}

export function generateParentheses(n: number): string[] {
  const res: string[] = [];
  const dfs = (cur: string, open: number, close: number): void => {
    if (cur.length === 2 * n) { res.push(cur); return; }
    if (open < n) dfs(cur + "(", open + 1, close);
    if (close < open) dfs(cur + ")", open, close + 1);
  };
  dfs("", 0, 0);
  return res;
}
