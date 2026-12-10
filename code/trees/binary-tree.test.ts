import { describe, it, expect } from "vitest";
import {
  TreeNode,
  sampleTree,
  height,
  size,
  preOrder,
  inOrder,
  postOrder,
  inOrderIterative,
  levelOrder,
  maxDepth,
  isSameTree,
  invertTree,
  isSymmetric,
  diameterOfBinaryTree,
  hasPathSum,
  serialize,
  deserialize,
} from "./binary-tree";

describe("traversals of sample tree", () => {
  const t = sampleTree();
  it("preOrder", () => expect(preOrder(t)).toEqual([1, 2, 4, 5, 3, 6]));
  it("inOrder recursive", () => expect(inOrder(t)).toEqual([4, 2, 5, 1, 3, 6]));
  it("postOrder", () => expect(postOrder(t)).toEqual([4, 5, 2, 6, 3, 1]));
  it("inOrder iterative matches recursive", () => expect(inOrderIterative(t)).toEqual(inOrder(t)));
  it("levelOrder", () => expect(levelOrder(t)).toEqual([[1], [2, 3], [4, 5, 6]]));
});

describe("height and size", () => {
  it("null height/size", () => {
    expect(height(null)).toBe(-1);
    expect(size(null)).toBe(0);
  });
  it("sample tree", () => {
    expect(height(sampleTree())).toBe(2);
    expect(size(sampleTree())).toBe(6);
  });
});

describe("interview problems", () => {
  it("maxDepth", () => expect(maxDepth(sampleTree())).toBe(3));

  it("isSameTree", () => {
    expect(isSameTree(sampleTree(), sampleTree())).toBe(true);
    const t2 = sampleTree(); t2.value = 99;
    expect(isSameTree(sampleTree(), t2)).toBe(false);
  });

  it("invertTree mirrors", () => {
    const t = new TreeNode(1, new TreeNode(2), new TreeNode(3));
    invertTree(t);
    expect(t.left?.value).toBe(3);
    expect(t.right?.value).toBe(2);
  });

  it("isSymmetric", () => {
    const t = new TreeNode(
      1,
      new TreeNode(2, new TreeNode(3), new TreeNode(4)),
      new TreeNode(2, new TreeNode(4), new TreeNode(3)),
    );
    expect(isSymmetric(t)).toBe(true);
    const t2 = new TreeNode(1, new TreeNode(2, null, new TreeNode(3)), new TreeNode(2, null, new TreeNode(3)));
    expect(isSymmetric(t2)).toBe(false);
  });

  // Longest path (in edges) is 4→2→1→3→6 = 4 edges.
  it("diameter", () => expect(diameterOfBinaryTree(sampleTree())).toBe(4));

  it("hasPathSum", () => {
    expect(hasPathSum(sampleTree(), 7)).toBe(true); // 1->2->4
    expect(hasPathSum(sampleTree(), 100)).toBe(false);
  });

  it("serialize/deserialize round trip", () => {
    const t = sampleTree();
    const s = serialize(t);
    const t2 = deserialize(s);
    expect(isSameTree(t, t2)).toBe(true);
  });
});
