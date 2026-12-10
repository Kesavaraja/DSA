// Reference implementations for the Recursion chapter.

export function factorial(n: number): number {
  if (n <= 1) return 1;
  return n * factorial(n - 1);
}

export function fib(n: number): number {
  if (n === 0) return 0;
  if (n === 1) return 1;
  return fib(n - 1) + fib(n - 2);
}

export function fibMemo(n: number, memo: number[] = []): number {
  if (n <= 1) return n;
  if (memo[n] !== undefined) return memo[n];
  return (memo[n] = fibMemo(n - 1, memo) + fibMemo(n - 2, memo));
}

export function binarySearchRec(
  arr: number[],
  target: number,
  lo = 0,
  hi = arr.length - 1,
): number {
  if (lo > hi) return -1;
  const mid = (lo + hi) >>> 1;
  if (arr[mid] === target) return mid;
  return arr[mid] < target
    ? binarySearchRec(arr, target, mid + 1, hi)
    : binarySearchRec(arr, target, lo, mid - 1);
}

export type TreeNode = {
  value: number;
  left: TreeNode | null;
  right: TreeNode | null;
};

export function sumTree(node: TreeNode | null): number {
  if (node === null) return 0;
  return node.value + sumTree(node.left) + sumTree(node.right);
}

export function subsets<T>(items: T[]): T[][] {
  const result: T[][] = [];
  const helper = (index: number, current: T[]): void => {
    if (index === items.length) {
      result.push([...current]);
      return;
    }
    helper(index + 1, current);
    current.push(items[index]);
    helper(index + 1, current);
    current.pop();
  };
  helper(0, []);
  return result;
}

export function myPow(x: number, n: number): number {
  if (n === 0) return 1;
  if (n < 0) return 1 / myPow(x, -n);
  const half = myPow(x, Math.floor(n / 2));
  return n % 2 === 0 ? half * half : half * half * x;
}

export function isPalindrome(s: string, lo = 0, hi = s.length - 1): boolean {
  if (lo >= hi) return true;
  if (s[lo] !== s[hi]) return false;
  return isPalindrome(s, lo + 1, hi - 1);
}
