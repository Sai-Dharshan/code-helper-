"""Thousand Separator (LeetCode 1556). One class per approach."""


# @approach from-the-right
class Solution__FromTheRight:
    def thousandSeparator(self, n: int) -> str:
        digits = str(n)
        out = []
        for i, ch in enumerate(reversed(digits)):
            if i > 0 and i % 3 == 0:
                out.append(".")
            out.append(ch)
        return "".join(reversed(out))
# @end


# @approach built-in-format
class Solution__BuiltInFormat:
    def thousandSeparator(self, n: int) -> str:
        return f"{n:,}".replace(",", ".")
# @end
