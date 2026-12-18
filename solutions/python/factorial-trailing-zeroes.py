"""Factorial Trailing Zeroes (LeetCode 172). One class per approach."""


# @approach count-each
class Solution__CountEach:
    def trailingZeroes(self, n: int) -> int:
        count = 0
        for i in range(5, n + 1, 5):  # only multiples of 5 contribute a factor 5
            while i % 5 == 0:
                count += 1
                i //= 5
        return count
# @end


# @approach powers-of-five
class Solution__PowersOfFive:
    def trailingZeroes(self, n: int) -> int:
        count = 0
        while n:
            n //= 5  # multiples of 5, then of 25, then of 125, ...
            count += n
        return count
# @end
