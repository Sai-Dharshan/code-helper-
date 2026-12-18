"""Apply Discount to Prices (LeetCode 2288). One class per approach."""
import re


# @approach split-words
class Solution__SplitWords:
    def discountPrices(self, sentence: str, discount: int) -> str:
        words = sentence.split(" ")
        for i, word in enumerate(words):
            if len(word) > 1 and word[0] == "$" and word[1:].isdigit():
                cents = int(word[1:]) * (100 - discount)  # exact integer cents
                words[i] = f"${cents // 100}.{cents % 100:02d}"
        return " ".join(words)
# @end


# @approach regex
class Solution__Regex:
    def discountPrices(self, sentence: str, discount: int) -> str:
        def apply(match: "re.Match[str]") -> str:
            cents = int(match.group(1)) * (100 - discount)
            return f"${cents // 100}.{cents % 100:02d}"

        # a whole word: '$' then digits, bounded by spaces or the ends of the sentence
        return re.sub(r"(?<!\S)\$([0-9]+)(?!\S)", apply, sentence)
# @end
