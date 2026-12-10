import { describe, it, expect } from "vitest";
import { insertionSort, mergeSort, quickSort, countingSort } from "./sorts";

const testCases: Array<{ name: string; input: number[]; want: number[] }> = [
  { name: "empty", input: [], want: [] },
  { name: "single", input: [7], want: [7] },
  { name: "sorted", input: [1, 2, 3, 4, 5], want: [1, 2, 3, 4, 5] },
  { name: "reverse", input: [5, 4, 3, 2, 1], want: [1, 2, 3, 4, 5] },
  { name: "duplicates", input: [3, 1, 2, 3, 1], want: [1, 1, 2, 3, 3] },
  { name: "negatives", input: [-2, 0, -5, 3, 1], want: [-5, -2, 0, 1, 3] },
];

describe("insertionSort", () => {
  for (const t of testCases) it(t.name, () => expect(insertionSort(t.input.slice())).toEqual(t.want));
});

describe("mergeSort", () => {
  for (const t of testCases) it(t.name, () => expect(mergeSort(t.input.slice())).toEqual(t.want));
});

describe("quickSort", () => {
  for (const t of testCases) it(t.name, () => expect(quickSort(t.input.slice())).toEqual(t.want));
});

describe("countingSort", () => {
  it("small non-negative ints", () => {
    expect(countingSort([3, 0, 2, 5, 1, 4, 5, 0], 5)).toEqual([0, 0, 1, 2, 3, 4, 5, 5]);
  });
});
