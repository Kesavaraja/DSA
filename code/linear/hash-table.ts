// Reference implementations for the Hash Tables chapter.

export class HashTable<K, V> {
  private buckets: Array<Array<[K, V]>>;
  private _size = 0;
  private static readonly INITIAL_CAP = 8;
  private static readonly MAX_LOAD_FACTOR = 0.75;

  constructor() {
    this.buckets = Array.from({ length: HashTable.INITIAL_CAP }, () => [] as Array<[K, V]>);
  }

  get size(): number { return this._size; }

  set(key: K, value: V): void {
    const bucket = this.bucketFor(key);
    for (const entry of bucket) {
      if (entry[0] === key) { entry[1] = value; return; }
    }
    bucket.push([key, value]);
    this._size++;
    if (this._size / this.buckets.length > HashTable.MAX_LOAD_FACTOR) this.rehash();
  }

  get(key: K): V | undefined {
    for (const entry of this.bucketFor(key)) {
      if (entry[0] === key) return entry[1];
    }
    return undefined;
  }

  delete(key: K): boolean {
    const bucket = this.bucketFor(key);
    for (let i = 0; i < bucket.length; i++) {
      if (bucket[i][0] === key) {
        bucket.splice(i, 1);
        this._size--;
        return true;
      }
    }
    return false;
  }

  private bucketFor(key: K): Array<[K, V]> {
    return this.buckets[this.hash(key) % this.buckets.length];
  }

  private hash(key: K): number {
    const s = String(key);
    let h = 5381;
    for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
    return h >>> 0;
  }

  private rehash(): void {
    const old = this.buckets;
    this.buckets = Array.from({ length: old.length * 2 }, () => [] as Array<[K, V]>);
    this._size = 0;
    for (const bucket of old) for (const [k, v] of bucket) this.set(k, v);
  }
}

export function containsDuplicate(nums: number[]): boolean {
  const seen = new Set<number>();
  for (const n of nums) {
    if (seen.has(n)) return true;
    seen.add(n);
  }
  return false;
}

export function longestConsecutive(nums: number[]): number {
  const set = new Set(nums);
  let best = 0;
  for (const n of set) {
    if (!set.has(n - 1)) {
      let cur = n;
      let len = 1;
      while (set.has(cur + 1)) { cur++; len++; }
      if (len > best) best = len;
    }
  }
  return best;
}

export function subarraySum(nums: number[], k: number): number {
  const count = new Map<number, number>([[0, 1]]);
  let sum = 0;
  let res = 0;
  for (const n of nums) {
    sum += n;
    res += count.get(sum - k) ?? 0;
    count.set(sum, (count.get(sum) ?? 0) + 1);
  }
  return res;
}
