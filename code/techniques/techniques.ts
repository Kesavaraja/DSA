// Two pointers, sliding window, prefix sums, bit ops.

// Two pointers
export function twoSumSorted(a: number[], target: number): [number, number] | null {
  let l = 0;
  let r = a.length - 1;
  while (l < r) {
    const s = a[l] + a[r];
    if (s === target) return [l, r];
    if (s < target) l++;
    else r--;
  }
  return null;
}

export function removeDuplicates(a: number[]): number {
  if (!a.length) return 0;
  let w = 1;
  for (let r = 1; r < a.length; r++) if (a[r] !== a[r - 1]) a[w++] = a[r];
  return w;
}

// Sliding window
export function maxSumK(a: number[], k: number): number {
  let sum = 0;
  for (let i = 0; i < k; i++) sum += a[i];
  let best = sum;
  for (let r = k; r < a.length; r++) {
    sum += a[r] - a[r - k];
    if (sum > best) best = sum;
  }
  return best;
}

export function longestUniqueSubstring(s: string): number {
  const seen = new Set<string>();
  let l = 0;
  let best = 0;
  for (let r = 0; r < s.length; r++) {
    while (seen.has(s[r])) seen.delete(s[l++]);
    seen.add(s[r]);
    if (r - l + 1 > best) best = r - l + 1;
  }
  return best;
}

export function longestSubarraySumLE(a: number[], target: number): number {
  let l = 0;
  let sum = 0;
  let best = 0;
  for (let r = 0; r < a.length; r++) {
    sum += a[r];
    while (sum > target) { sum -= a[l++]; }
    if (r - l + 1 > best) best = r - l + 1;
  }
  return best;
}

// Prefix sums
export class PrefixSum {
  private p: number[];
  constructor(a: number[]) {
    this.p = new Array(a.length + 1).fill(0);
    for (let i = 0; i < a.length; i++) this.p[i + 1] = this.p[i] + a[i];
  }
  rangeSum(l: number, r: number): number { return this.p[r + 1] - this.p[l]; }
}

export class PrefixSum2D {
  private p: number[][];
  constructor(matrix: number[][]) {
    const R = matrix.length;
    const C = R ? matrix[0].length : 0;
    this.p = Array.from({ length: R + 1 }, () => new Array(C + 1).fill(0));
    for (let r = 0; r < R; r++) {
      for (let c = 0; c < C; c++) {
        this.p[r + 1][c + 1] =
          this.p[r][c + 1] + this.p[r + 1][c] - this.p[r][c] + matrix[r][c];
      }
    }
  }
  sumRegion(r1: number, c1: number, r2: number, c2: number): number {
    return this.p[r2 + 1][c2 + 1] - this.p[r1][c2 + 1] - this.p[r2 + 1][c1] + this.p[r1][c1];
  }
}

export class DifferenceArray {
  private diff: number[];
  constructor(n: number) { this.diff = new Array(n + 1).fill(0); }
  rangeAdd(l: number, r: number, v: number): void {
    this.diff[l] += v;
    if (r + 1 < this.diff.length) this.diff[r + 1] -= v;
  }
  build(): number[] {
    const out: number[] = [];
    let running = 0;
    for (let i = 0; i < this.diff.length - 1; i++) { running += this.diff[i]; out.push(running); }
    return out;
  }
}

// Bit ops
export function popcount(x: number): number {
  let c = 0;
  while (x !== 0) { x &= x - 1; c++; }
  return c;
}

export const isPow2 = (x: number): boolean => x > 0 && (x & (x - 1)) === 0;

export function singleNumber(nums: number[]): number {
  return nums.reduce((a, b) => a ^ b, 0);
}

export function countingBits(n: number): number[] {
  const dp = new Array<number>(n + 1).fill(0);
  for (let i = 1; i <= n; i++) dp[i] = dp[i >> 1] + (i & 1);
  return dp;
}
