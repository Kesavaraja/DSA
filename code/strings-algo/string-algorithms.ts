// String algorithms — KMP, Rabin-Karp, Z-algorithm.

export function kmp(text: string, pattern: string): number[] {
  const m = pattern.length;
  if (m === 0) return [];
  const pi = new Array<number>(m).fill(0);
  for (let i = 1, k = 0; i < m; i++) {
    while (k > 0 && pattern[i] !== pattern[k]) k = pi[k - 1];
    if (pattern[i] === pattern[k]) k++;
    pi[i] = k;
  }
  const matches: number[] = [];
  for (let i = 0, k = 0; i < text.length; i++) {
    while (k > 0 && text[i] !== pattern[k]) k = pi[k - 1];
    if (text[i] === pattern[k]) k++;
    if (k === m) { matches.push(i - m + 1); k = pi[m - 1]; }
  }
  return matches;
}

export function rabinKarp(text: string, pattern: string): number[] {
  const m = pattern.length;
  const n = text.length;
  if (m === 0 || m > n) return [];
  const BASE = 257n;
  const MOD = 1_000_000_007n;
  let patHash = 0n;
  let txtHash = 0n;
  let power = 1n;
  for (let i = 0; i < m; i++) {
    patHash = (patHash * BASE + BigInt(pattern.charCodeAt(i))) % MOD;
    txtHash = (txtHash * BASE + BigInt(text.charCodeAt(i))) % MOD;
    if (i > 0) power = (power * BASE) % MOD;
  }
  const matches: number[] = [];
  for (let i = 0; i <= n - m; i++) {
    if (patHash === txtHash && text.substring(i, i + m) === pattern) matches.push(i);
    if (i + m < n) {
      const removed = (BigInt(text.charCodeAt(i)) * power) % MOD;
      txtHash = (txtHash + MOD - removed) % MOD;
      txtHash = (txtHash * BASE + BigInt(text.charCodeAt(i + m))) % MOD;
    }
  }
  return matches;
}

export function zFunction(s: string): number[] {
  const n = s.length;
  const z = new Array<number>(n).fill(0);
  let l = 0;
  let r = 0;
  for (let i = 1; i < n; i++) {
    if (i < r) z[i] = Math.min(r - i, z[i - l]);
    while (i + z[i] < n && s[z[i]] === s[i + z[i]]) z[i]++;
    if (i + z[i] > r) { l = i; r = i + z[i]; }
  }
  return z;
}
