"""Valid Parentheses (LeetCode 20). One class per approach."""


# @approach repeated-removal
class Solution__RepeatedRemoval:
    def isValid(self, s: str) -> bool:
        previous = None
        while previous != s:  # keep deleting innermost matching pairs until nothing changes
            previous = s
            s = s.replace("()", "").replace("[]", "").replace("{}", "")
        return s == ""
# @end


# @approach stack
class Solution__Stack:
    def isValid(self, s: str) -> bool:
        pairs = {")": "(", "]": "[", "}": "{"}
        stack = []
        for ch in s:
            if ch in pairs:
                if not stack or stack.pop() != pairs[ch]:
                    return False
            else:
                stack.append(ch)
        return not stack
# @end
