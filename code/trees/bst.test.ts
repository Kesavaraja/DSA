import { describe, it, expect } from "vitest";
import { BST, BSTNode, isValidBST, kthSmallest, lcaBST, sortedArrayToBST } from "./bst";

describe("BST", () => {
  it("insert + contains + inOrder is sorted", () => {
    const t = new BST<number>();
    [50, 30, 70, 20, 40, 60, 80].forEach(v => t.insert(v));
    expect(t.inOrder()).toEqual([20, 30, 40, 50, 60, 70, 80]);
    expect(t.contains(40)).toBe(true);
    expect(t.contains(100)).toBe(false);
  });

  it("min and max", () => {
    const t = new BST<number>();
    [50, 30, 70, 20, 40, 60, 80].forEach(v => t.insert(v));
    expect(t.min()).toBe(20);
    expect(t.max()).toBe(80);
  });

  it("delete: leaf", () => {
    const t = new BST<number>();
    [50, 30, 70].forEach(v => t.insert(v));
    t.delete(30);
    expect(t.inOrder()).toEqual([50, 70]);
    expect(t.contains(30)).toBe(false);
  });

  it("delete: one child", () => {
    const t = new BST<number>();
    [50, 30, 70, 20].forEach(v => t.insert(v));
    t.delete(30);
    expect(t.inOrder()).toEqual([20, 50, 70]);
  });

  it("delete: two children (uses successor)", () => {
    const t = new BST<number>();
    [50, 30, 70, 20, 40, 60, 80].forEach(v => t.insert(v));
    t.delete(30);
    expect(t.inOrder()).toEqual([20, 40, 50, 60, 70, 80]);
    expect(t.contains(30)).toBe(false);
  });

  it("delete root", () => {
    const t = new BST<number>();
    [50, 30, 70, 20, 40, 60, 80].forEach(v => t.insert(v));
    t.delete(50);
    expect(t.inOrder()).toEqual([20, 30, 40, 60, 70, 80]);
    expect(t.contains(50)).toBe(false);
  });
});

describe("interview problems", () => {
  const buildTree = (): BSTNode<number> => {
    const t = new BST<number>();
    [5, 3, 8, 1, 4, 7, 9].forEach(v => t.insert(v));
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return (t as any).root;
  };

  it("isValidBST true", () => expect(isValidBST(buildTree())).toBe(true));

  it("isValidBST false when node.right < node", () => {
    const bad = new BSTNode(5, new BSTNode(3), new BSTNode(4));
    expect(isValidBST(bad)).toBe(false);
  });

  it("kthSmallest", () => {
    const root = buildTree();
    expect(kthSmallest(root, 1)).toBe(1);
    expect(kthSmallest(root, 3)).toBe(4);
    expect(kthSmallest(root, 7)).toBe(9);
  });

  it("LCA of BST", () => {
    const root = buildTree();
    expect(lcaBST(root, 1, 4).value).toBe(3);
    expect(lcaBST(root, 3, 8).value).toBe(5);
    expect(lcaBST(root, 7, 9).value).toBe(8);
  });

  it("sortedArrayToBST produces valid BST with correct in-order", () => {
    const root = sortedArrayToBST([1, 2, 3, 4, 5, 6, 7]);
    expect(isValidBST(root)).toBe(true);
    // in-order
    const out: number[] = [];
    const walk = (n: BSTNode<number> | null): void => {
      if (!n) return;
      walk(n.left);
      out.push(n.value);
      walk(n.right);
    };
    walk(root);
    expect(out).toEqual([1, 2, 3, 4, 5, 6, 7]);
  });
});
