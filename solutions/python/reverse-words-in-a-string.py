"""Reverse Words in a String (LeetCode 151). One class per approach."""


# @approach split-reverse
class Solution__SplitReverse:
    def reverseWords(self, s: str) -> str:
        return " ".join(reversed(s.split()))  # split() with no argument drops all extra spaces
# @end


# @approach scan-from-end
class Solution__ScanFromEnd:
    def reverseWords(self, s: str) -> str:
        words = []
        i = len(s) - 1
        while i >= 0:
            while i >= 0 and s[i] == " ":
                i -= 1
            if i < 0:
                break
            end = i
            while i >= 0 and s[i] != " ":
                i -= 1
            words.append(s[i + 1 : end + 1])  # word found right-to-left = output order
        return " ".join(words)
# @end


# @approach reverse-twice
class Solution__ReverseTwice:
    def reverseWords(self, s: str) -> str:
        chars = list(s)  # Python strings are immutable; C++ does this on the string itself

        def reverse(lo: int, hi: int) -> None:
            while lo < hi:
                chars[lo], chars[hi] = chars[hi], chars[lo]
                lo, hi = lo + 1, hi - 1

        # 1. compact: copy words left with single spaces between them
        write = 0
        read = 0
        n = len(chars)
        while read < n:
            if chars[read] != " ":
                if write > 0:
                    chars[write] = " "
                    write += 1
                while read < n and chars[read] != " ":
                    chars[write] = chars[read]
                    write, read = write + 1, read + 1
            else:
                read += 1
        del chars[write:]
        # 2. reverse everything, 3. reverse each word back
        reverse(0, len(chars) - 1)
        start = 0
        for end in range(len(chars) + 1):
            if end == len(chars) or chars[end] == " ":
                reverse(start, end - 1)
                start = end + 1
        return "".join(chars)
# @end
