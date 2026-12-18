"""Three Equal Parts (LeetCode 927). One class per approach."""
from typing import List


# @approach brute-force
class Solution__BruteForce:
    def threeEqualParts(self, arr: List[int]) -> List[int]:
        n = len(arr)
        if 1 not in arr:
            return [0, n - 1]  # every split gives 0 == 0 == 0

        def value(lo: int, hi: int) -> int:
            v = 0
            for bit in arr[lo:hi]:
                v = v * 2 + bit
            return v

        for i in range(n - 2):
            for j in range(i + 2, n):
                if value(0, i + 1) == value(i + 1, j) == value(j, n):
                    return [i, j]
        return [-1, -1]
# @end


# @approach align-ones
class Solution__AlignOnes:
    def threeEqualParts(self, arr: List[int]) -> List[int]:
        n = len(arr)
        ones = sum(arr)
        if ones == 0:
            return [0, n - 1]
        if ones % 3:
            return [-1, -1]
        k = ones // 3
        starts, seen = [], 0  # index of the first 1 in each third
        for idx, bit in enumerate(arr):
            if bit:
                if seen % k == 0:
                    starts.append(idx)
                seen += 1
        a, b, c = starts
        # the third part must run to the end, so it fixes the pattern (and its trailing zeros)
        while c < n and arr[a] == arr[b] == arr[c]:
            a, b, c = a + 1, b + 1, c + 1
        return [a - 1, b] if c == n else [-1, -1]
# @end
