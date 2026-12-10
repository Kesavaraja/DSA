// Reference implementations for the Strings chapter.

export function reverseString(s: string): string {
  return [...s].reverse().join("");
}

export function isPalindromeSimple(s: string): boolean {
  const cleaned = s.toLowerCase().replace(/[^a-z0-9]/g, "");
  let l = 0;
  let r = cleaned.length - 1;
  while (l < r) if (cleaned[l++] !== cleaned[r--]) return false;
  return true;
}

export function isValidPalindrome(s: string): boolean {
  const isAlnum = (c: string): boolean => /[a-z0-9]/i.test(c);
  s = s.toLowerCase();
  let l = 0;
  let r = s.length - 1;
  while (l < r) {
    while (l < r && !isAlnum(s[l])) l++;
    while (l < r && !isAlnum(s[r])) r--;
    if (s[l++] !== s[r--]) return false;
  }
  return true;
}

export function isAnagram(s: string, t: string): boolean {
  if (s.length !== t.length) return false;
  const cnt = new Map<string, number>();
  for (const c of s) cnt.set(c, (cnt.get(c) ?? 0) + 1);
  for (const c of t) {
    if (!cnt.has(c)) return false;
    const v = (cnt.get(c) as number) - 1;
    if (v === 0) cnt.delete(c);
    else cnt.set(c, v);
  }
  return cnt.size === 0;
}

export function lengthOfLongestSubstring(s: string): number {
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

export function groupAnagrams(strs: string[]): string[][] {
  const groups = new Map<string, string[]>();
  for (const s of strs) {
    const key = [...s].sort().join("");
    if (!groups.has(key)) groups.set(key, []);
    (groups.get(key) as string[]).push(s);
  }
  return [...groups.values()];
}

export function longestPalindrome(s: string): string {
  let start = 0;
  let maxLen = 0;
  const expand = (l: number, r: number): void => {
    while (l >= 0 && r < s.length && s[l] === s[r]) {
      l--;
      r++;
    }
    if (r - l - 1 > maxLen) {
      maxLen = r - l - 1;
      start = l + 1;
    }
  };
  for (let i = 0; i < s.length; i++) {
    expand(i, i);
    expand(i, i + 1);
  }
  return s.substring(start, start + maxLen);
}

export function myAtoi(s: string): number {
  const MIN = -(2 ** 31);
  const MAX = 2 ** 31 - 1;
  let i = 0;
  let sign = 1;
  let res = 0;
  while (i < s.length && s[i] === " ") i++;
  if (s[i] === "+" || s[i] === "-") {
    sign = s[i] === "-" ? -1 : 1;
    i++;
  }
  while (i < s.length && s[i] >= "0" && s[i] <= "9") {
    res = res * 10 + Number(s[i]);
    i++;
  }
  res *= sign;
  return Math.max(MIN, Math.min(MAX, res));
}

export function encode(strs: string[]): string {
  return strs.map((s) => `${s.length}#${s}`).join("");
}

export function decode(s: string): string[] {
  const res: string[] = [];
  let i = 0;
  while (i < s.length) {
    const j = s.indexOf("#", i);
    const len = Number(s.slice(i, j));
    res.push(s.slice(j + 1, j + 1 + len));
    i = j + 1 + len;
  }
  return res;
}

export function minWindow(s: string, t: string): string {
  if (t.length > s.length) return "";
  const need = new Map<string, number>();
  for (const c of t) need.set(c, (need.get(c) ?? 0) + 1);
  let missing = t.length;
  let l = 0;
  let best: [number, number] = [-1, -1];
  for (let r = 0; r < s.length; r++) {
    if ((need.get(s[r]) ?? 0) > 0) missing--;
    need.set(s[r], (need.get(s[r]) ?? 0) - 1);
    while (missing === 0) {
      if (best[0] === -1 || r - l < best[1] - best[0]) best = [l, r];
      need.set(s[l], (need.get(s[l]) ?? 0) + 1);
      if ((need.get(s[l]) ?? 0) > 0) missing++;
      l++;
    }
  }
  return best[0] === -1 ? "" : s.substring(best[0], best[1] + 1);
}

export function reverseWords(s: string): string {
  return s.trim().split(/\s+/).reverse().join(" ");
}

export function longestCommonPrefix(strs: string[]): string {
  if (!strs.length) return "";
  let prefix = strs[0];
  for (let i = 1; i < strs.length; i++) {
    while (!strs[i].startsWith(prefix)) prefix = prefix.slice(0, -1);
    if (!prefix) return "";
  }
  return prefix;
}
