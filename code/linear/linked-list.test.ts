import { describe, it, expect } from "vitest";
import {
  SinglyLinkedList,
  ListNode,
  fromArray,
  toArray,
  reverseList,
  hasCycle,
  middleNode,
  mergeTwoLists,
  removeNthFromEnd,
  detectCycle,
  addTwoNumbers,
} from "./linked-list";

describe("SinglyLinkedList", () => {
  it("pushFront / pushBack / popFront", () => {
    const l = new SinglyLinkedList<number>();
    l.pushBack(1); l.pushBack(2); l.pushBack(3); l.pushFront(0);
    expect(l.toArray()).toEqual([0, 1, 2, 3]);
    expect(l.popFront()).toBe(0);
    expect(l.length).toBe(3);
  });

  it("find", () => {
    const l = new SinglyLinkedList<number>();
    [10, 20, 30].forEach(v => l.pushBack(v));
    expect(l.find(20)?.value).toBe(20);
    expect(l.find(99)).toBeNull();
  });
});

describe("reverseList", () => {
  it("reverses a list", () => {
    const head = fromArray([1, 2, 3, 4]);
    expect(toArray(reverseList(head))).toEqual([4, 3, 2, 1]);
  });
  it("empty list", () => {
    expect(reverseList(null)).toBeNull();
  });
});

describe("hasCycle", () => {
  it("no cycle", () => {
    expect(hasCycle(fromArray([1, 2, 3]))).toBe(false);
  });
  it("with cycle", () => {
    const head = fromArray([1, 2, 3, 4]);
    // link tail to node 2
    let tail = head; while (tail!.next) tail = tail!.next;
    tail!.next = head!.next;
    expect(hasCycle(head)).toBe(true);
  });
});

describe("middleNode", () => {
  it("odd length", () => {
    expect(middleNode(fromArray([1, 2, 3]))!.value).toBe(2);
  });
  it("even length picks second middle", () => {
    expect(middleNode(fromArray([1, 2, 3, 4]))!.value).toBe(3);
  });
});

describe("mergeTwoLists", () => {
  it("merges", () => {
    expect(toArray(mergeTwoLists(fromArray([1, 2, 4]), fromArray([1, 3, 4])))).toEqual([1, 1, 2, 3, 4, 4]);
  });
});

describe("removeNthFromEnd", () => {
  it("removes 2nd from end", () => {
    expect(toArray(removeNthFromEnd(fromArray([1, 2, 3, 4, 5]), 2))).toEqual([1, 2, 3, 5]);
  });
  it("removes only element", () => {
    expect(toArray(removeNthFromEnd(fromArray([1]), 1))).toEqual([]);
  });
});

describe("detectCycle", () => {
  it("returns cycle start", () => {
    const head = fromArray([1, 2, 3, 4, 5]);
    let tail = head; while (tail!.next) tail = tail!.next;
    tail!.next = head!.next!.next; // point to node with value 3
    expect(detectCycle(head)?.value).toBe(3);
  });
  it("returns null when no cycle", () => {
    expect(detectCycle(fromArray([1, 2, 3]))).toBeNull();
  });
});

describe("addTwoNumbers", () => {
  it("adds reverse-digit lists", () => {
    // 342 + 465 = 807
    expect(toArray(addTwoNumbers(fromArray([2, 4, 3]), fromArray([5, 6, 4])))).toEqual([7, 0, 8]);
  });
  it("handles carry through", () => {
    // 99 + 1 = 100
    expect(toArray(addTwoNumbers(fromArray([9, 9]), fromArray([1])))).toEqual([0, 0, 1]);
  });
});
