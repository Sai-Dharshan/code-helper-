"""Add Two Integers (LeetCode 2235). One class per approach."""


# @approach operator
class Solution__Operator:
    def sum(self, num1: int, num2: int) -> int:
        return num1 + num2
# @end


# @approach bitwise
class Solution__Bitwise:
    def sum(self, num1: int, num2: int) -> int:
        mask = 0xFFFFFFFF  # Python ints are unbounded, so emulate 32 bits
        a, b = num1 & mask, num2 & mask
        while b:
            a, b = (a ^ b) & mask, ((a & b) << 1) & mask
        return a if a <= 0x7FFFFFFF else ~(a ^ mask)
# @end
