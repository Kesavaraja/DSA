import { describe, it, expect } from "vitest";
import { gcd, lcm, extGcd, sieve, factorize, powMod } from "./number-theory";

describe("gcd / lcm", () => {
  it("gcd", () => {
    expect(gcd(12, 18)).toBe(6);
    expect(gcd(0, 5)).toBe(5);
    expect(gcd(5, 0)).toBe(5);
    expect(gcd(-12, 18)).toBe(6);
  });
  it("lcm", () => {
    expect(lcm(4, 6)).toBe(12);
    expect(lcm(0, 5)).toBe(0);
  });
});

describe("extGcd", () => {
  it("bezout identity", () => {
    const [g, x, y] = extGcd(30, 12);
    expect(g).toBe(6);
    expect(30 * x + 12 * y).toBe(6);
  });
});

describe("sieve", () => {
  it("primes up to 30", () => {
    expect(sieve(30)).toEqual([2, 3, 5, 7, 11, 13, 17, 19, 23, 29]);
  });
  it("edge", () => {
    expect(sieve(1)).toEqual([]);
    expect(sieve(2)).toEqual([2]);
  });
});

describe("factorize", () => {
  it("prime factorization", () => {
    expect([...factorize(60).entries()].sort()).toEqual([[2, 2], [3, 1], [5, 1]]);
    expect([...factorize(97).entries()]).toEqual([[97, 1]]);
    expect([...factorize(1).entries()]).toEqual([]);
  });
});

describe("powMod", () => {
  it("Fermat", () => {
    // 2^10 mod 1000 = 1024 mod 1000 = 24
    expect(powMod(2n, 10n, 1000n)).toBe(24n);
    // 3^13 mod 7 = 3 (Fermat: 3^6 == 1 mod 7)
    expect(powMod(3n, 13n, 7n)).toBe(3n);
    // 5^0 = 1
    expect(powMod(5n, 0n, 100n)).toBe(1n);
  });
});
