"""Asteroid Collision (LeetCode 735). One class per approach."""
from typing import List


# @approach simulate-pairs
class Solution__SimulatePairs:
    def asteroidCollision(self, asteroids: List[int]) -> List[int]:
        rocks = list(asteroids)
        changed = True
        while changed:
            changed = False
            for i in range(len(rocks) - 1):
                a, b = rocks[i], rocks[i + 1]
                if a > 0 > b:  # moving towards each other
                    if abs(a) > abs(b):
                        rocks = rocks[: i + 1] + rocks[i + 2 :]
                    elif abs(a) < abs(b):
                        rocks = rocks[:i] + rocks[i + 1 :]
                    else:
                        rocks = rocks[:i] + rocks[i + 2 :]
                    changed = True
                    break  # indexes shifted: rescan from the start
        return rocks
# @end


# @approach stack
class Solution__Stack:
    def asteroidCollision(self, asteroids: List[int]) -> List[int]:
        stack: List[int] = []
        for rock in asteroids:
            alive = True
            while alive and rock < 0 and stack and stack[-1] > 0:
                if stack[-1] < -rock:
                    stack.pop()  # the right-mover explodes; keep checking
                elif stack[-1] == -rock:
                    stack.pop()  # both explode
                    alive = False
                else:
                    alive = False  # the incoming left-mover explodes
            if alive:
                stack.append(rock)
        return stack
# @end
