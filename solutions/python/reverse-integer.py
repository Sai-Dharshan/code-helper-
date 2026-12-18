"""Reverse Integer (LeetCode 7). One class per approach."""


# @approach string-reversal
class Solution__StringReversal:
    def reverse(self, x: int) -> int:
        sign = -1 if x < 0 else 1
        result = sign * int(str(abs(x))[::-1])
        return result if -2**31 <= result <= 2**31 - 1 else 0
# @end


# @approach digit-math
class Solution__DigitMath:
    def reverse(self, x: int) -> int:
        INT_MAX = 2**31 - 1
        sign = -1 if x < 0 else 1
        x = abs(x)
        result = 0
        while x:
            digit = x % 10
            x //= 10
            # result * 10 + digit > INT_MAX  <=>  result > (INT_MAX - digit) // 10
            if result > (INT_MAX - digit) // 10:
                return 0
            result = result * 10 + digit
        return sign * result
# @end
