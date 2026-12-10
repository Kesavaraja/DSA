import { describe, it, expect } from "vitest";
import {
  Stack,
  isValid,
  MinStack,
  evalRPN,
  dailyTemperatures,
  largestRectangleArea,
  simplifyPath,
} from "./stacks";

describe("Stack", () => {
  it("push/pop/peek", () => {
    const s = new Stack<number>();
    s.push(1); s.push(2);
    expect(s.peek()).toBe(2);
    expect(s.pop()).toBe(2);
    expect(s.size).toBe(1);
  });
});

describe("isValid", () => {
  it("balanced", () => {
    expect(isValid("()[]{}")).toBe(true);
    expect(isValid("([{}])")).toBe(true);
  });
  it("unbalanced", () => {
    expect(isValid("(]")).toBe(false);
    expect(isValid("([)]")).toBe(false);
    expect(isValid("(")).toBe(false);
  });
});

describe("MinStack", () => {
  it("tracks running min", () => {
    const m = new MinStack();
    m.push(3); m.push(5); m.push(2); m.push(1);
    expect(m.getMin()).toBe(1);
    m.pop();
    expect(m.getMin()).toBe(2);
    m.pop();
    expect(m.getMin()).toBe(3);
  });
});

describe("evalRPN", () => {
  it("basic", () => {
    expect(evalRPN(["2", "1", "+", "3", "*"])).toBe(9);
    expect(evalRPN(["4", "13", "5", "/", "+"])).toBe(6);
  });
});

describe("dailyTemperatures", () => {
  it("returns days-until-warmer", () => {
    expect(dailyTemperatures([73, 74, 75, 71, 69, 72, 76, 73])).toEqual([1, 1, 4, 2, 1, 1, 0, 0]);
  });
});

describe("largestRectangleArea", () => {
  it("classic", () => {
    expect(largestRectangleArea([2, 1, 5, 6, 2, 3])).toBe(10);
    expect(largestRectangleArea([2, 4])).toBe(4);
  });
});

describe("simplifyPath", () => {
  it("canonicalizes", () => {
    expect(simplifyPath("/home/")).toBe("/home");
    expect(simplifyPath("/a/./b/../../c/")).toBe("/c");
    expect(simplifyPath("/../")).toBe("/");
    expect(simplifyPath("/a//b////c/d//././/..")).toBe("/a/b/c");
  });
});
