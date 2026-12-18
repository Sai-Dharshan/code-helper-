"""Decode String (LeetCode 394). One class per approach."""


# @approach stack
class Solution__Stack:
    def decodeString(self, s: str) -> str:
        stack = []  # (text before '[', repeat count)
        current, count = "", 0
        for ch in s:
            if ch.isdigit():
                count = count * 10 + int(ch)  # counts can have several digits
            elif ch == "[":
                stack.append((current, count))
                current, count = "", 0
            elif ch == "]":
                before, k = stack.pop()
                current = before + current * k
            else:
                current += ch
        return current
# @end


# @approach recursion
class Solution__Recursion:
    def decodeString(self, s: str) -> str:
        def parse(i: int):
            """Decode s[i:] up to the matching ']' (or the end); return (text, next index)."""
            out = []
            while i < len(s) and s[i] != "]":
                if s[i].isdigit():
                    k = 0
                    while s[i].isdigit():
                        k = k * 10 + int(s[i])
                        i += 1
                    inner, i = parse(i + 1)  # skip '['
                    out.append(inner * k)
                    i += 1  # skip ']'
                else:
                    out.append(s[i])
                    i += 1
            return "".join(out), i

        return parse(0)[0]
# @end
