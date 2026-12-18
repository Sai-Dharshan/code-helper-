"""Evaluate Reverse Polish Notation (LeetCode 150). One class per approach."""
from typing import List


# @approach stack
class Solution__Stack:
    def evalRPN(self, tokens: List[str]) -> int:
        stack: List[int] = []
        for token in tokens:
            if token in ("+", "-", "*", "/"):
                b, a = stack.pop(), stack.pop()  # the right operand is on top
                if token == "+":
                    stack.append(a + b)
                elif token == "-":
                    stack.append(a - b)
                elif token == "*":
                    stack.append(a * b)
                else:
                    stack.append(int(a / b))  # truncate toward zero; exact for 32-bit operands
            else:
                stack.append(int(token))
        return stack[0]
# @end


# @approach recursion
class Solution__Recursion:
    def evalRPN(self, tokens: List[str]) -> int:
        position = len(tokens)

        def evaluate() -> int:
            """Evaluate the expression that ends just before `position`."""
            nonlocal position
            position -= 1
            token = tokens[position]
            if token not in ("+", "-", "*", "/"):
                return int(token)
            b = evaluate()  # the right operand ends right before the operator
            a = evaluate()
            if token == "+":
                return a + b
            if token == "-":
                return a - b
            if token == "*":
                return a * b
            return int(a / b)

        return evaluate()
# @end
