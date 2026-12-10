import { describe, it, expect } from "vitest";
import { Queue, CircularQueue, QueueViaStacks, maxSlidingWindow, RecentCounter } from "./queues";

describe("Queue", () => {
  it("FIFO", () => {
    const q = new Queue<number>();
    q.enqueue(1); q.enqueue(2); q.enqueue(3);
    expect(q.dequeue()).toBe(1);
    expect(q.dequeue()).toBe(2);
    expect(q.size).toBe(1);
    expect(q.peek()).toBe(3);
  });
});

describe("CircularQueue", () => {
  it("wraps around", () => {
    const q = new CircularQueue<number>(3);
    expect(q.enqueue(1)).toBe(true);
    expect(q.enqueue(2)).toBe(true);
    expect(q.enqueue(3)).toBe(true);
    expect(q.enqueue(4)).toBe(false);
    expect(q.dequeue()).toBe(1);
    expect(q.enqueue(4)).toBe(true);
    expect(q.dequeue()).toBe(2);
    expect(q.dequeue()).toBe(3);
    expect(q.dequeue()).toBe(4);
    expect(q.dequeue()).toBeUndefined();
  });
});

describe("QueueViaStacks", () => {
  it("FIFO order via two stacks", () => {
    const q = new QueueViaStacks<number>();
    q.enqueue(1); q.enqueue(2); q.enqueue(3);
    expect(q.dequeue()).toBe(1);
    q.enqueue(4);
    expect(q.dequeue()).toBe(2);
    expect(q.dequeue()).toBe(3);
    expect(q.dequeue()).toBe(4);
    expect(q.dequeue()).toBeUndefined();
  });
});

describe("maxSlidingWindow", () => {
  it("standard cases", () => {
    expect(maxSlidingWindow([1, 3, -1, -3, 5, 3, 6, 7], 3)).toEqual([3, 3, 5, 5, 6, 7]);
    expect(maxSlidingWindow([1], 1)).toEqual([1]);
  });
});

describe("RecentCounter", () => {
  it("counts pings in 3000ms window", () => {
    const c = new RecentCounter();
    expect(c.ping(1)).toBe(1);
    expect(c.ping(100)).toBe(2);
    expect(c.ping(3001)).toBe(3);
    expect(c.ping(3002)).toBe(3);
  });
});
