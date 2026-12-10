// Reference implementations for the Linked Lists chapter.

export class ListNode<T> {
  constructor(
    public value: T,
    public next: ListNode<T> | null = null,
  ) {}
}

export class SinglyLinkedList<T> {
  private head: ListNode<T> | null = null;
  private tail: ListNode<T> | null = null;
  private _length = 0;

  get length(): number {
    return this._length;
  }

  pushFront(value: T): void {
    this.head = new ListNode(value, this.head);
    if (!this.tail) this.tail = this.head;
    this._length++;
  }

  pushBack(value: T): void {
    const node = new ListNode(value);
    if (this.tail) this.tail.next = node;
    else this.head = node;
    this.tail = node;
    this._length++;
  }

  popFront(): T | undefined {
    if (!this.head) return undefined;
    const v = this.head.value;
    this.head = this.head.next;
    if (!this.head) this.tail = null;
    this._length--;
    return v;
  }

  find(value: T): ListNode<T> | null {
    let cur = this.head;
    while (cur) {
      if (cur.value === value) return cur;
      cur = cur.next;
    }
    return null;
  }

  toArray(): T[] {
    const out: T[] = [];
    let cur = this.head;
    while (cur) {
      out.push(cur.value);
      cur = cur.next;
    }
    return out;
  }
}

// Utility: build a linked list from an array.
export function fromArray<T>(arr: T[]): ListNode<T> | null {
  const dummy = new ListNode<T>(undefined as unknown as T);
  let tail = dummy;
  for (const v of arr) {
    tail.next = new ListNode(v);
    tail = tail.next;
  }
  return dummy.next;
}

export function toArray<T>(head: ListNode<T> | null): T[] {
  const out: T[] = [];
  while (head) {
    out.push(head.value);
    head = head.next;
  }
  return out;
}

// Interview problems

export function reverseList<T>(head: ListNode<T> | null): ListNode<T> | null {
  let prev: ListNode<T> | null = null;
  let cur = head;
  while (cur) {
    const next = cur.next;
    cur.next = prev;
    prev = cur;
    cur = next;
  }
  return prev;
}

export function hasCycle<T>(head: ListNode<T> | null): boolean {
  let slow = head;
  let fast = head;
  while (fast && fast.next) {
    slow = (slow as ListNode<T>).next;
    fast = fast.next.next;
    if (slow === fast) return true;
  }
  return false;
}

export function middleNode<T>(head: ListNode<T> | null): ListNode<T> | null {
  let slow = head;
  let fast = head;
  while (fast && fast.next) {
    slow = (slow as ListNode<T>).next;
    fast = fast.next.next;
  }
  return slow;
}

export function mergeTwoLists(
  a: ListNode<number> | null,
  b: ListNode<number> | null,
): ListNode<number> | null {
  const dummy = new ListNode<number>(0);
  let tail = dummy;
  while (a && b) {
    if (a.value <= b.value) {
      tail.next = a;
      a = a.next;
    } else {
      tail.next = b;
      b = b.next;
    }
    tail = tail.next as ListNode<number>;
  }
  tail.next = a ?? b;
  return dummy.next;
}

export function removeNthFromEnd<T>(head: ListNode<T> | null, n: number): ListNode<T> | null {
  const dummy = new ListNode<T>(undefined as unknown as T, head);
  let slow: ListNode<T> = dummy;
  let fast: ListNode<T> = dummy;
  for (let i = 0; i < n; i++) fast = fast.next as ListNode<T>;
  while (fast.next) {
    fast = fast.next;
    slow = slow.next as ListNode<T>;
  }
  slow.next = (slow.next as ListNode<T>).next;
  return dummy.next;
}

export function detectCycle<T>(head: ListNode<T> | null): ListNode<T> | null {
  let slow = head;
  let fast = head;
  while (fast && fast.next) {
    slow = (slow as ListNode<T>).next;
    fast = fast.next.next;
    if (slow === fast) {
      let p = head;
      while (p !== slow) {
        p = (p as ListNode<T>).next;
        slow = (slow as ListNode<T>).next;
      }
      return p;
    }
  }
  return null;
}

export function addTwoNumbers(
  a: ListNode<number> | null,
  b: ListNode<number> | null,
): ListNode<number> | null {
  const dummy = new ListNode<number>(0);
  let tail = dummy;
  let carry = 0;
  while (a || b || carry) {
    const s = (a?.value ?? 0) + (b?.value ?? 0) + carry;
    carry = Math.floor(s / 10);
    tail.next = new ListNode(s % 10);
    tail = tail.next;
    a = a?.next ?? null;
    b = b?.next ?? null;
  }
  return dummy.next;
}
