# Number Theory Basics — GCD, Sieve, Modular Arithmetic

> **One-line summary:** The math you need for interview problems and competitive programming: computing GCD/LCM, enumerating primes with the Sieve of Eratosthenes, modular arithmetic without overflow, and modular inverses via Fermat / Extended Euclid.

## 1. GCD, LCM — Euclid's Algorithm

The **greatest common divisor** of a and b via:
```
gcd(a, b) = gcd(b, a mod b), with gcd(a, 0) = a
```

O(log min(a, b)).

```typescript
export const gcd = (a: number, b: number): number => b === 0 ? Math.abs(a) : gcd(b, a % b);
export const lcm = (a: number, b: number): number => Math.abs(a * b) / gcd(a, b);
```

**Extended Euclid** finds (x, y) such that `a*x + b*y = gcd(a, b)` — used for modular inverses.

```typescript
export function extGcd(a: number, b: number): [number, number, number] {
  if (b === 0) return [a, 1, 0];
  const [g, x1, y1] = extGcd(b, a % b);
  return [g, y1, x1 - Math.floor(a / b) * y1];
}
```

## 2. Sieve of Eratosthenes — All Primes up to N in O(N log log N)

```typescript
export function sieve(n: number): number[] {
  const isPrime = new Array(n + 1).fill(true);
  isPrime[0] = isPrime[1] = false;
  for (let i = 2; i * i <= n; i++) {
    if (isPrime[i]) for (let j = i * i; j <= n; j += i) isPrime[j] = false;
  }
  const primes: number[] = [];
  for (let i = 2; i <= n; i++) if (isPrime[i]) primes.push(i);
  return primes;
}
```

For n = 10^7, runs in ~200 ms in Node.js.

**Linear sieve** is O(N) with extra bookkeeping — rarely needed in interviews.

## 3. Modular Arithmetic

Every competitive-programming problem "count ... modulo 10^9 + 7" needs modular arithmetic.

- `(a + b) % m = ((a % m) + (b % m)) % m`
- `(a - b) % m = ((a % m - b % m) + m) % m` — add m to avoid negatives
- `(a * b) % m = ((a % m) * (b % m)) % m` — beware overflow (use `BigInt` in JS if `a * b > 2^53`)
- `(a / b) % m` requires **modular inverse** of b modulo m.

### Fast modular exponentiation

Compute `base^exp mod m` in O(log exp).

```typescript
export function powMod(base: bigint, exp: bigint, m: bigint): bigint {
  let result = 1n;
  base = base % m;
  while (exp > 0n) {
    if (exp & 1n) result = (result * base) % m;
    base = (base * base) % m;
    exp >>= 1n;
  }
  return result;
}
```

### Modular inverse

If m is prime (like 10^9 + 7): `a^(-1) mod m = a^(m - 2) mod m` (Fermat's little theorem).

```typescript
export const modInverse = (a: bigint, m: bigint) => powMod(a, m - 2n, m);
```

If m isn't prime, use Extended Euclid.

## 4. Prime Factorization — O(sqrt(n))

```typescript
export function factorize(n: number): Map<number, number> {
  const map = new Map<number, number>();
  for (let p = 2; p * p <= n; p++) {
    while (n % p === 0) {
      map.set(p, (map.get(p) ?? 0) + 1);
      n = Math.floor(n / p);
    }
  }
  if (n > 1) map.set(n, (map.get(n) ?? 0) + 1);
  return map;
}
```

For repeated factorization queries, precompute smallest prime factor (SPF) up to N via a modified sieve — O(log n) per query.

## 5. Euler's Totient phi(n)

Number of integers in `[1, n]` coprime to n. `phi(p) = p - 1` for prime p. `phi(p^k) = p^(k-1) * (p-1)`. Multiplicative: `phi(a * b) = phi(a) * phi(b)` when gcd(a, b) = 1.

Used in RSA and in counting Farey fractions.

## 6. Where number theory is used

- **Cryptography** — RSA, elliptic curves, hashing.
- **Hashing** — modular arithmetic for hash bucketing.
- **Random number generators** — modular arithmetic.
- **Competitive programming** — extremely common in ICPC / Codeforces.
- **Data-integrity checks** — CRC, checksums.

## 7. Curated problems (7)

### 7.1 Count Primes — LeetCode 204 — Medium
Sieve.
```typescript
function countPrimes(n: number): number {
  if (n < 2) return 0;
  const isPrime = new Array(n).fill(true);
  isPrime[0] = isPrime[1] = false;
  for (let i = 2; i * i < n; i++)
    if (isPrime[i]) for (let j = i * i; j < n; j += i) isPrime[j] = false;
  return isPrime.filter(Boolean).length;
}
```

### 7.2 GCD of Strings — LeetCode 1071 — Easy
`gcd(a, b) = a + b == b + a ? a[:gcd(len(a), len(b))] : ""`.

### 7.3 Powx of n — LeetCode 50 — Medium
Fast exponentiation.

### 7.4 Perfect Squares — LeetCode 279 — Medium
BFS or Legendre's four-square theorem.

### 7.5 Ugly Number II — LeetCode 264 — Medium
DP with three pointers for factors 2, 3, 5.

### 7.6 Fraction to Recurring Decimal — LeetCode 166 — Medium
Long division + hash-map of remainders to detect cycle.

### 7.7 Distinct Numbers of Consecutive Elements in a Subarray — variant
Uses modular hashing to speed up window checks.

## 8. Quick-recall cheat sheet

- **`gcd(a, b) = gcd(b, a mod b)`** — Euclid's; O(log min(a, b)).
- **Sieve of Eratosthenes** — all primes up to N in O(N log log N).
- **Modular arithmetic:** apply mod at every add/sub/mul; use `BigInt` in JS for products > 2^53.
- **Fast exponentiation** — O(log exp); needed for modular inverse and large powers.
- **Modular inverse via Fermat** — `a^-1 = a^(m-2) mod m`, if m prime.
- **Prime factorization** — O(sqrt(n)); use SPF sieve for many queries.
- **Interview flag:** any "answer modulo 10^9 + 7" problem needs modular arithmetic; any "kth prime" or "sum of primes" needs a sieve.
