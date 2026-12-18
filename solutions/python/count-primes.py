"""Count Primes (LeetCode 204). One class per approach."""
from typing import List


# @approach trial-division
class Solution__TrialDivision:
    def countPrimes(self, n: int) -> int:
        def is_prime(k: int) -> bool:
            if k < 2:
                return False
            d = 2
            while d * d <= k:
                if k % d == 0:
                    return False
                d += 1
            return True

        return sum(1 for k in range(2, n) if is_prime(k))
# @end


# @approach sieve
class Solution__Sieve:
    def countPrimes(self, n: int) -> int:
        if n < 3:
            return 0
        is_prime = [True] * n
        is_prime[0] = is_prime[1] = False
        p = 2
        while p * p < n:
            if is_prime[p]:
                for multiple in range(p * p, n, p):
                    is_prime[multiple] = False
            p += 1
        return sum(is_prime)
# @end


# @approach linear-sieve
class Solution__LinearSieve:
    def countPrimes(self, n: int) -> int:
        is_composite = [False] * max(n, 2)
        primes: List[int] = []
        for i in range(2, n):
            if not is_composite[i]:
                primes.append(i)
            for p in primes:
                if i * p >= n:
                    break
                is_composite[i * p] = True  # p is the smallest prime factor of i * p
                if i % p == 0:
                    break
        return len(primes)
# @end
