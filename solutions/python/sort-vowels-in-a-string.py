"""Sort Vowels in a String (LeetCode 2785). One class per approach."""


# @approach collect-and-sort
class Solution__CollectAndSort:
    def sortVowels(self, s: str) -> str:
        vowels = set("aeiouAEIOU")
        sorted_vowels = iter(sorted(ch for ch in s if ch in vowels))
        return "".join(next(sorted_vowels) if ch in vowels else ch for ch in s)
# @end


# @approach counting-sort
class Solution__CountingSort:
    def sortVowels(self, s: str) -> str:
        order = "AEIOUaeiou"  # the 10 vowels in ASCII order
        counts = {v: 0 for v in order}
        for ch in s:
            if ch in counts:
                counts[ch] += 1
        out = []
        k = 0  # index into `order` of the next vowel to place
        for ch in s:
            if ch in counts:
                while counts[order[k]] == 0:
                    k += 1
                out.append(order[k])
                counts[order[k]] -= 1
            else:
                out.append(ch)
        return "".join(out)
# @end
