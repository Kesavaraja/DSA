// Sorting algorithms.

export function insertionSort<T>(a: T[], cmp: (x: T, y: T) => number = defaultCmp): T[] {
  for (let i = 1; i < a.length; i++) {
    const cur = a[i];
    let j = i - 1;
    while (j >= 0 && cmp(a[j], cur) > 0) { a[j + 1] = a[j]; j--; }
    a[j + 1] = cur;
  }
  return a;
}

export function mergeSort<T>(a: T[], cmp: (x: T, y: T) => number = defaultCmp): T[] {
  if (a.length <= 1) return a.slice();
  const mid = a.length >> 1;
  const left = mergeSort(a.slice(0, mid), cmp);
  const right = mergeSort(a.slice(mid), cmp);
  const merged: T[] = [];
  let i = 0;
  let j = 0;
  while (i < left.length && j < right.length) {
    if (cmp(left[i], right[j]) <= 0) merged.push(left[i++]);
    else merged.push(right[j++]);
  }
  while (i < left.length) merged.push(left[i++]);
  while (j < right.length) merged.push(right[j++]);
  return merged;
}

export function quickSort<T>(
  a: T[],
  lo = 0,
  hi = a.length - 1,
  cmp: (x: T, y: T) => number = defaultCmp,
): T[] {
  if (lo >= hi) return a;
  const mid = (lo + hi) >> 1;
  const pivot = a[mid];
  let i = lo;
  let j = hi;
  while (i <= j) {
    while (cmp(a[i], pivot) < 0) i++;
    while (cmp(a[j], pivot) > 0) j--;
    if (i <= j) { [a[i], a[j]] = [a[j], a[i]]; i++; j--; }
  }
  quickSort(a, lo, j, cmp);
  quickSort(a, i, hi, cmp);
  return a;
}

export function countingSort(a: number[], k: number): number[] {
  const count = new Array<number>(k + 1).fill(0);
  for (const x of a) count[x]++;
  const out: number[] = [];
  for (let v = 0; v <= k; v++) {
    for (let i = 0; i < count[v]; i++) out.push(v);
  }
  return out;
}

function defaultCmp<T>(x: T, y: T): number { return x < y ? -1 : x > y ? 1 : 0; }
