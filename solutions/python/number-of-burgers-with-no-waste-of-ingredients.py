"""Number of Burgers with No Waste of Ingredients (LeetCode 1276). One class per approach."""
from typing import List


# @approach brute-force
class Solution__BruteForce:
    def numOfBurgers(self, tomatoSlices: int, cheeseSlices: int) -> List[int]:
        # every burger uses one cheese slice, so try every split of the cheese
        for jumbo in range(cheeseSlices + 1):
            small = cheeseSlices - jumbo
            if 4 * jumbo + 2 * small == tomatoSlices:
                return [jumbo, small]
        return []
# @end


# @approach linear-system
class Solution__LinearSystem:
    def numOfBurgers(self, tomatoSlices: int, cheeseSlices: int) -> List[int]:
        # 4j + 2s = T and j + s = C  =>  j = (T - 2C) / 2
        diff = tomatoSlices - 2 * cheeseSlices
        if diff < 0 or diff % 2 == 1:
            return []
        jumbo = diff // 2
        small = cheeseSlices - jumbo
        return [jumbo, small] if small >= 0 else []
# @end
