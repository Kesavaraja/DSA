# Bit Manipulation — Hacks with 1s and 0s

> **One-line summary:** Direct manipulation of binary representations gives extremely fast, memory-efficient solutions to problems involving sets, flags, parity, or arithmetic tricks. Every operation is a single CPU instruction.

## 1. What is it? (Plain English)

Numbers in memory are just sequences of bits (0s and 1s). Standard math operates on the whole number; bitwise operations act on individual bits.

The six core bitwise operators (in JS / C / most languages):
- **`&` AND** — bit is 1 only if both are 1. `0b1100 & 0b1010 = 0b1000`.
- **`|` OR** — bit is 1 if either is 1. `0b1100 | 0b1010 = 0b1110`.
- **`^` XOR** — bit is 1 if bits differ. `0b1100 ^ 0b1010 = 0b0110`.
- **`~` NOT** — flip all bits.
- **`<<` left shift** — multiply by 2^n.
- **`>>` right shift** — divide by 2^n (sign-extending in JS/Java; use `>>>` for logical shift).

## 2. Why does it exist? (The problem it solves)

- **Speed.** All bit ops are single-cycle CPU instructions. Faster than any arithmetic replacement.
- **Compact sets.** A 32-bit integer holds a set of 32 flags (or 32 booleans). 100x smaller than an array of booleans.
- **Elegant algorithms.** XOR-based find-the-single-element, low-bit tricks in Fenwick trees, subset iteration for bitmask DP.
- **Systems / embedded code.** Register manipulation, packet parsing, protocol flags.

## 3. How it works (Intuition + classic tricks)

### Common patterns

| Task | Code |
|---|---|
| Set bit `i` | `x |= (1 << i)` |
| Clear bit `i` | `x &= ~(1 << i)` |
| Toggle bit `i` | `x ^= (1 << i)` |
| Check bit `i` | `(x >> i) & 1` or `x & (1 << i)` |
| Count set bits (popcount) | `x.toString(2).match(/1/g)?.length ?? 0` (or Brian Kernighan's below) |
| Isolate lowest set bit | `x & -x` |
| Clear lowest set bit | `x & (x - 1)` |
| Check if power of 2 | `x > 0 && (x & (x - 1)) === 0` |
| Multiply by 2^k | `x << k` |
| Divide by 2^k | `x >> k` |
| Swap without temp | `a ^= b; b ^= a; a ^= b;` |
| Sign of int | `x >> 31` (arithmetic shift) |
| Get lowest N bits | `x & ((1 << n) - 1)` |
| Set of subsets iteration | see below |

### Brian Kernighan's popcount

```typescript
function popcount(x: number): number {
  let count = 0;
  while (x !== 0) { x &= x - 1; count++; }  // clears lowest set bit each iteration
  return count;
}
```

### Iterate every subset of a bitmask

```typescript
let sub = mask;
while (sub > 0) {
  process(sub);
  sub = (sub - 1) & mask;
}
process(0); // don't forget the empty subset
```

Total iterations across all subsets = `3^n`, not `4^n`.

### JavaScript specifics

- Bit ops convert to 32-bit signed integers first. `1 << 30` = 1073741824, `1 << 31` = -2147483648, `1 << 32` = 1 (wraps).
- For 32-bit-plus flags, use `BigInt`: `1n << 32n`.
- `>>` sign-extends; `>>>` zero-fills (unsigned right shift).

## 4. Core operations & complexity

Every bit op is O(1). Combined tricks:

| Task | Time | Space |
|---|---|---|
| Set/clear/toggle a bit | O(1) | O(1) |
| Popcount | O(bits) or O(popcount) with Kernighan | O(1) |
| Iterate all 2^n subsets of a mask | O(2^n) | O(1) |
| Iterate all subsets of every mask | O(3^n) | O(1) |
| Bitmask DP (n = 20-25 max) | O(2^n * n) | O(2^n) |

## 5. Implementation in JavaScript / TypeScript

```typescript
// Popcount (Brian Kernighan's)
export function popcount(x: number): number {
  let c = 0;
  while (x !== 0) { x &= x - 1; c++; }
  return c;
}

// Is x a power of 2?
export const isPow2 = (x: number) => x > 0 && (x & (x - 1)) === 0;

// Lowest set bit as a value: 12 (0b1100) -> 4 (0b100)
export const lowBit = (x: number) => x & -x;

// Test bit
export const testBit = (x: number, i: number) => ((x >> i) & 1) === 1;

// Set / clear / toggle
export const setBit = (x: number, i: number) => x | (1 << i);
export const clearBit = (x: number, i: number) => x & ~(1 << i);
export const toggleBit = (x: number, i: number) => x ^ (1 << i);

// Iterate subsets of a bitmask.
export function* subsets(mask: number): Generator<number> {
  yield 0;
  let sub = mask;
  while (sub > 0) { yield sub; sub = (sub - 1) & mask; }
}
```

## 6. Pros and Cons

**Pros**
- **Blindingly fast.** Single CPU instructions.
- **Compact.** 32 flags in one int; 1 million booleans in ~4 MB via bitset.
- **Elegant closed-form solutions** to specific problems (XOR uniqueness, subset enumeration).

**Cons**
- **Cryptic.** Bit-twiddled code is hard to read; comment liberally.
- **JS limits to 32-bit signed ints** for standard ops; use `BigInt` for wider.
- **Error-prone.** Off-by-one in bit positions; wrong shift operator (`>>` vs `>>>`); precedence gotchas (`&` has lower precedence than `==` in JS).
- **Rarely essential** for product-company interviews — but always impressive when it fits.

## 7. Where it's used in the real world

- **Network protocols** — every TCP/IP header field is bit-packed. Same for HTTP/2 frames, TLS records.
- **Databases** — MySQL bitmap indexes, PostgreSQL bitmaps for index intersection.
- **Bloom filters** — bitset with hash-derived positions.
- **Graphics / GPUs** — pixel format packing, texture sampling flags.
- **Compression** — Huffman coding writes variable-bit-length codes.
- **Cryptography** — SHA, AES, XOR-based ciphers all use bit ops.
- **Memory allocators** — bitmaps of free / used pages.
- **File permissions** — Unix permissions are 3 bits per user class.
- **Chess engines** — bitboards (a 64-bit int per piece type) let you compute attacks with a handful of shifts.

## 8. Common variations / related topics

- **Bitset / bitmap** — array-of-bits data structure; std::bitset in C++, `BitSet` in Java.
- **Bitmask DP** — subset problems with n <= ~20.
- [Bloom filters](../08-advanced/02-bloom-filters.md) — probabilistic set with bit manipulation.
- **Gray code** — successive values differ in exactly one bit.
- **Bit-parallel algorithms** — treat a word as 64 parallel bits (BitmapIndex, SIMD).

## 9. Interview patterns this unlocks

- **XOR uniqueness** — find the single non-duplicated element in an array where all others appear twice.
- **Bitmask DP** — traveling salesman with n <= 20, subset covering.
- **Power-of-2 checks and tricks** — hash sizing, buffer sizing.
- **Subset iteration** — bitmask enumeration of all subsets of a set of size <= 20.

## 10. Curated problems (10)

### 10.1 Single Number — LeetCode 136 — Easy
Every element appears twice except one. XOR everything.
```typescript
function singleNumber(nums: number[]): number {
  return nums.reduce((a, b) => a ^ b, 0);
}
```

### 10.2 Number of 1 Bits — LeetCode 191 — Easy
Popcount.

### 10.3 Counting Bits — LeetCode 338 — Easy
DP: `count[i] = count[i >> 1] + (i & 1)`.

### 10.4 Reverse Bits — LeetCode 190 — Easy
Loop 32 times or use nibble-table lookup.

### 10.5 Missing Number — LeetCode 268 — Easy
XOR all indices with all values; the remaining bits are the missing index.

### 10.6 Single Number III — LeetCode 260 — Medium
Two singles; XOR all -> `xy` (XOR of the two). Pick any set bit of `xy` to partition into two groups; XOR within groups.

### 10.7 Sum of Two Integers (no + or -) — LeetCode 371 — Medium
`sum = a ^ b; carry = (a & b) << 1;` loop until no carry.

### 10.8 Subsets — LeetCode 78 — Medium
Iterate 0..2^n-1; for each mask, include indices with bit set.

### 10.9 Maximum XOR of Two Numbers — LeetCode 421 — Medium
Bit-trie or greedy bit-by-bit hash-set approach.

### 10.10 Bitwise AND of Numbers Range — LeetCode 201 — Medium
Common prefix of m and n in binary.

## 11. Quick-recall cheat sheet

- **AND, OR, XOR, NOT, `<<`, `>>`, `>>>`** are all O(1) — trust them.
- **`x & (x - 1)`** clears the lowest set bit — foundation of Fenwick and popcount.
- **`x & -x`** isolates the lowest set bit.
- **`x > 0 && (x & (x - 1)) === 0`** — power of 2 test.
- **XOR is its own inverse** — pair-canceling; single-element hunting; swap without temp.
- **Bitmask DP** for n <= 20-25.
- **JS: `<< / >>` are 32-bit; `>>>` is unsigned; use `BigInt` for 64-bit.**
- **Precedence gotcha in JS:** `if (x & y == 0)` parses as `x & (y == 0)`. Always parenthesize.
- **Rarely essential** in interviews, but instantly earns respect when it fits (XOR one-off, popcount, bitmask DP).
