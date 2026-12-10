// Advanced structures: LRU cache, Bloom filter, quickselect, Fisher-Yates.

class DNode<K, V> {
  prev: DNode<K, V> | null = null;
  next: DNode<K, V> | null = null;
  constructor(public key: K, public value: V) {}
}

export class LRUCache<K, V> {
  private map = new Map<K, DNode<K, V>>();
  private head: DNode<K, V>;
  private tail: DNode<K, V>;

  constructor(private capacity: number) {
    this.head = new DNode<K, V>(null as unknown as K, null as unknown as V);
    this.tail = new DNode<K, V>(null as unknown as K, null as unknown as V);
    this.head.next = this.tail;
    this.tail.prev = this.head;
  }

  get(key: K): V | undefined {
    const node = this.map.get(key);
    if (!node) return undefined;
    this.remove(node);
    this.addFirst(node);
    return node.value;
  }

  put(key: K, value: V): void {
    let node = this.map.get(key);
    if (node) {
      node.value = value;
      this.remove(node);
      this.addFirst(node);
      return;
    }
    node = new DNode(key, value);
    this.map.set(key, node);
    this.addFirst(node);
    if (this.map.size > this.capacity) {
      const evict = this.tail.prev as DNode<K, V>;
      this.remove(evict);
      this.map.delete(evict.key);
    }
  }

  private addFirst(node: DNode<K, V>): void {
    node.prev = this.head;
    node.next = this.head.next;
    (this.head.next as DNode<K, V>).prev = node;
    this.head.next = node;
  }

  private remove(node: DNode<K, V>): void {
    (node.prev as DNode<K, V>).next = node.next;
    (node.next as DNode<K, V>).prev = node.prev;
  }
}

export class BloomFilter {
  private bits: Uint8Array;
  private m: number;
  private k: number;

  constructor(expectedN: number, falsePositiveRate: number) {
    this.m = Math.ceil(-expectedN * Math.log(falsePositiveRate) / Math.LN2 ** 2);
    this.k = Math.max(1, Math.round((this.m / expectedN) * Math.LN2));
    this.bits = new Uint8Array(Math.ceil(this.m / 8));
  }

  add(value: string): void {
    for (let i = 0; i < this.k; i++) {
      const idx = this.hash(value, i) % this.m;
      this.bits[idx >> 3] |= 1 << (idx & 7);
    }
  }

  has(value: string): boolean {
    for (let i = 0; i < this.k; i++) {
      const idx = this.hash(value, i) % this.m;
      if (!(this.bits[idx >> 3] & (1 << (idx & 7)))) return false;
    }
    return true;
  }

  private hash(s: string, seed: number): number {
    let h = 2166136261 ^ seed;
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }
}

export function quickSelect(a: number[], k: number): number {
  const arr = a.slice();
  const pick = (lo: number, hi: number, kk: number): number => {
    if (lo === hi) return arr[lo];
    const p = arr[lo + Math.floor(Math.random() * (hi - lo + 1))];
    let lt = lo;
    let gt = hi;
    let i = lo;
    while (i <= gt) {
      if (arr[i] < p) { [arr[lt], arr[i]] = [arr[i], arr[lt]]; lt++; i++; }
      else if (arr[i] > p) { [arr[i], arr[gt]] = [arr[gt], arr[i]]; gt--; }
      else i++;
    }
    if (kk < lt) return pick(lo, lt - 1, kk);
    if (kk > gt) return pick(gt + 1, hi, kk);
    return p;
  };
  return pick(0, arr.length - 1, k);
}

export function shuffle<T>(a: T[]): T[] {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
