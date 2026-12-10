// Reference implementations for the Segment Tree + Fenwick Tree chapter.

export class FenwickTree {
  private bit: number[];
  private n: number;
  constructor(size: number) {
    this.n = size;
    this.bit = new Array(size + 1).fill(0);
  }

  update(i: number, delta: number): void {
    for (let x = i + 1; x <= this.n; x += x & -x) this.bit[x] += delta;
  }

  private prefix(i: number): number {
    let s = 0;
    for (let x = i + 1; x > 0; x -= x & -x) s += this.bit[x];
    return s;
  }

  rangeSum(l: number, r: number): number {
    return this.prefix(r) - (l > 0 ? this.prefix(l - 1) : 0);
  }
}

export class SegmentTree {
  private tree: number[];
  private n: number;
  private op: (a: number, b: number) => number;
  private identity: number;

  constructor(arr: number[], op: (a: number, b: number) => number, identity = 0) {
    this.n = arr.length;
    this.op = op;
    this.identity = identity;
    this.tree = new Array(4 * Math.max(1, this.n)).fill(identity);
    if (this.n) this.build(arr, 1, 0, this.n - 1);
  }

  private build(a: number[], node: number, lo: number, hi: number): void {
    if (lo === hi) {
      this.tree[node] = a[lo];
      return;
    }
    const mid = (lo + hi) >> 1;
    this.build(a, node * 2, lo, mid);
    this.build(a, node * 2 + 1, mid + 1, hi);
    this.tree[node] = this.op(this.tree[node * 2], this.tree[node * 2 + 1]);
  }

  update(i: number, value: number): void {
    this.updateRec(1, 0, this.n - 1, i, value);
  }

  private updateRec(node: number, lo: number, hi: number, i: number, v: number): void {
    if (lo === hi) {
      this.tree[node] = v;
      return;
    }
    const mid = (lo + hi) >> 1;
    if (i <= mid) this.updateRec(node * 2, lo, mid, i, v);
    else this.updateRec(node * 2 + 1, mid + 1, hi, i, v);
    this.tree[node] = this.op(this.tree[node * 2], this.tree[node * 2 + 1]);
  }

  query(l: number, r: number): number {
    return this.queryRec(1, 0, this.n - 1, l, r);
  }

  private queryRec(node: number, lo: number, hi: number, l: number, r: number): number {
    if (r < lo || hi < l) return this.identity;
    if (l <= lo && hi <= r) return this.tree[node];
    const mid = (lo + hi) >> 1;
    return this.op(
      this.queryRec(node * 2, lo, mid, l, r),
      this.queryRec(node * 2 + 1, mid + 1, hi, l, r),
    );
  }
}
