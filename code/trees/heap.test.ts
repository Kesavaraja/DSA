import { describe, it, expect } from "vitest";
import { Heap, findKthLargest, minMeetingRooms, MedianFinder } from "./heap";

describe("Heap", () => {
  it("min-heap by default", () => {
    const h = new Heap<number>();
    [5, 2, 8, 1, 3].forEach(v => h.push(v));
    const out: number[] = [];
    while (h.size) out.push(h.pop() as number);
    expect(out).toEqual([1, 2, 3, 5, 8]);
  });

  it("max-heap with reverse comparator", () => {
    const h = new Heap<number>((a, b) => b - a);
    [5, 2, 8, 1, 3].forEach(v => h.push(v));
    const out: number[] = [];
    while (h.size) out.push(h.pop() as number);
    expect(out).toEqual([8, 5, 3, 2, 1]);
  });

  it("heapify from iterable in O(n)", () => {
    const h = Heap.from<number>([9, 4, 6, 1, 8, 2]);
    const out: number[] = [];
    while (h.size) out.push(h.pop() as number);
    expect(out).toEqual([1, 2, 4, 6, 8, 9]);
  });

  it("peek does not remove", () => {
    const h = new Heap<number>();
    h.push(3); h.push(1); h.push(2);
    expect(h.peek()).toBe(1);
    expect(h.size).toBe(3);
  });
});

describe("findKthLargest", () => {
  it("3rd largest", () => {
    expect(findKthLargest([3, 2, 1, 5, 6, 4], 2)).toBe(5);
    expect(findKthLargest([3, 2, 3, 1, 2, 4, 5, 5, 6], 4)).toBe(4);
  });
});

describe("minMeetingRooms", () => {
  it("classic", () => {
    expect(minMeetingRooms([[0, 30], [5, 10], [15, 20]])).toBe(2);
    expect(minMeetingRooms([[7, 10], [2, 4]])).toBe(1);
  });
});

describe("MedianFinder", () => {
  it("streaming median", () => {
    const m = new MedianFinder();
    m.addNum(1); expect(m.findMedian()).toBe(1);
    m.addNum(2); expect(m.findMedian()).toBe(1.5);
    m.addNum(3); expect(m.findMedian()).toBe(2);
    m.addNum(4); expect(m.findMedian()).toBe(2.5);
  });
});
