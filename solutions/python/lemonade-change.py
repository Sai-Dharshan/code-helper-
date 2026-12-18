"""Lemonade Change (LeetCode 860). One class per approach."""
from typing import List


# @approach register-list
class Solution__RegisterList:
    def lemonadeChange(self, bills: List[int]) -> bool:
        register: List[int] = []
        for bill in bills:
            change = bill - 5
            register.sort(reverse=True)  # try large bills first
            kept = []
            for b in register:
                if b <= change:
                    change -= b
                else:
                    kept.append(b)
            if change:
                return False
            register = kept + [bill]
        return True
# @end


# @approach counters
class Solution__Counters:
    def lemonadeChange(self, bills: List[int]) -> bool:
        fives = tens = 0
        for bill in bills:
            if bill == 5:
                fives += 1
            elif bill == 10:
                if not fives:
                    return False
                fives, tens = fives - 1, tens + 1
            else:  # 20: prefer 10 + 5 so we keep fives, which are more flexible
                if tens and fives:
                    tens, fives = tens - 1, fives - 1
                elif fives >= 3:
                    fives -= 3
                else:
                    return False
        return True
# @end
