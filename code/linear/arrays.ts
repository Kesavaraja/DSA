// Reference implementations for the Arrays chapter.

export class DynamicArray<T> {
  private data: (T | undefined)[];
  private _length = 0;
  private capacity: number;

  constructor(initialCapacity = 8) {
    this.capacity = initialCapacity;
    this.data = new Array<T>(initialCapacity);
  }

  get length(): number {
    return this._length;
  }

  get(i: number): T {
    if (i < 0 || i >= this._length) throw new RangeError("index out of bounds");
    return this.data[i] as T;
  }

  set(i: number, value: T): void {
    if (i < 0 || i >= this._length) throw new RangeError("index out of bounds");
    this.data[i] = value;
  }

  push(value: T): void {
    if (this._length === this.capacity) this.resize(this.capacity * 2);
    this.data[this._length++] = value;
  }

  pop(): T | undefined {
    if (this._length === 0) return undefined;
    const value = this.data[--this._length];
    this.data[this._length] = undefined;
    return value as T;
  }

  insert(i: number, value: T): void {
    if (i < 0 || i > this._length) throw new RangeError("index out of bounds");
    if (this._length === this.capacity) this.resize(this.capacity * 2);
    for (let j = this._length; j > i; j--) this.data[j] = this.data[j - 1];
    this.data[i] = value;
    this._length++;
  }

  removeAt(i: number): T {
    if (i < 0 || i >= this._length) throw new RangeError("index out of bounds");
    const removed = this.data[i] as T;
    for (let j = i; j < this._length - 1; j++) this.data[j] = this.data[j + 1];
    this.data[--this._length] = undefined;
    return removed;
  }

  private resize(newCap: number): void {
    const bigger = new Array<T>(newCap);
    for (let i = 0; i < this._length; i++) bigger[i] = this.data[i];
    this.data = bigger;
    this.capacity = newCap;
  }
}

// ── Interview problems

export function twoSum(nums: number[], target: number): [number, number] {
  const seen = new Map<number, number>();
  for (let i = 0; i < nums.length; i++) {
    const need = target - nums[i];
    if (seen.has(need)) return [seen.get(need) as number, i];
    seen.set(nums[i], i);
  }
  throw new Error("no pair");
}

export function maxProfit(prices: number[]): number {
  let minPrice = Infinity;
  let best = 0;
  for (const p of prices) {
    if (p < minPrice) minPrice = p;
    else if (p - minPrice > best) best = p - minPrice;
  }
  return best;
}

export function moveZeroes(nums: number[]): void {
  let w = 0;
  for (let r = 0; r < nums.length; r++) {
    if (nums[r] !== 0) {
      [nums[w], nums[r]] = [nums[r], nums[w]];
      w++;
    }
  }
}

export function productExceptSelf(nums: number[]): number[] {
  const n = nums.length;
  const out = new Array<number>(n).fill(1);
  let left = 1;
  for (let i = 0; i < n; i++) {
    out[i] = left;
    left *= nums[i];
  }
  let right = 1;
  for (let i = n - 1; i >= 0; i--) {
    out[i] *= right;
    right *= nums[i];
  }
  return out;
}

export function maxSubArray(nums: number[]): number {
  let best = nums[0];
  let cur = nums[0];
  for (let i = 1; i < nums.length; i++) {
    cur = Math.max(nums[i], cur + nums[i]);
    best = Math.max(best, cur);
  }
  return best;
}

export function rotate(nums: number[], k: number): void {
  const n = nums.length;
  k %= n;
  const rev = (l: number, r: number): void => {
    while (l < r) {
      [nums[l], nums[r]] = [nums[r], nums[l]];
      l++;
      r--;
    }
  };
  rev(0, n - 1);
  rev(0, k - 1);
  rev(k, n - 1);
}

export function merge(nums1: number[], m: number, nums2: number[], n: number): void {
  let i = m - 1;
  let j = n - 1;
  let k = m + n - 1;
  while (j >= 0) {
    if (i >= 0 && nums1[i] > nums2[j]) nums1[k--] = nums1[i--];
    else nums1[k--] = nums2[j--];
  }
}

export function maxArea(height: number[]): number {
  let l = 0;
  let r = height.length - 1;
  let best = 0;
  while (l < r) {
    const area = Math.min(height[l], height[r]) * (r - l);
    if (area > best) best = area;
    if (height[l] < height[r]) l++;
    else r--;
  }
  return best;
}

export function threeSum(nums: number[]): number[][] {
  nums.sort((a, b) => a - b);
  const res: number[][] = [];
  for (let i = 0; i < nums.length - 2; i++) {
    if (i > 0 && nums[i] === nums[i - 1]) continue;
    let l = i + 1;
    let r = nums.length - 1;
    while (l < r) {
      const s = nums[i] + nums[l] + nums[r];
      if (s === 0) {
        res.push([nums[i], nums[l], nums[r]]);
        while (l < r && nums[l] === nums[l + 1]) l++;
        while (l < r && nums[r] === nums[r - 1]) r--;
        l++;
        r--;
      } else if (s < 0) l++;
      else r--;
    }
  }
  return res;
}

export function trap(height: number[]): number {
  let l = 0;
  let r = height.length - 1;
  let leftMax = 0;
  let rightMax = 0;
  let total = 0;
  while (l < r) {
    if (height[l] < height[r]) {
      if (height[l] >= leftMax) leftMax = height[l];
      else total += leftMax - height[l];
      l++;
    } else {
      if (height[r] >= rightMax) rightMax = height[r];
      else total += rightMax - height[r];
      r--;
    }
  }
  return total;
}
