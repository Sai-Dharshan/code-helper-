"""To Lower Case (LeetCode 709). One class per approach."""


# @approach built-in
class Solution__BuiltIn:
    def toLowerCase(self, s: str) -> str:
        return s.lower()
# @end


# @approach ascii-offset
class Solution__AsciiOffset:
    def toLowerCase(self, s: str) -> str:
        out = []
        for ch in s:
            if "A" <= ch <= "Z":
                ch = chr(ord(ch) + 32)  # 'a' - 'A' == 32 in ASCII
            out.append(ch)
        return "".join(out)
# @end
