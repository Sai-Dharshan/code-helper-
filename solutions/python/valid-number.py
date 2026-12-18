"""Valid Number (LeetCode 65). One class per approach."""
import re


# @approach regex
class Solution__Regex:
    def isNumber(self, s: str) -> bool:
        pattern = r"[+-]?([0-9]+\.?[0-9]*|\.[0-9]+)([eE][+-]?[0-9]+)?"
        return re.fullmatch(pattern, s) is not None
# @end


# @approach flags
class Solution__Flags:
    def isNumber(self, s: str) -> bool:
        seen_digit = seen_dot = seen_exp = False
        for i, ch in enumerate(s):
            if ch.isdigit():
                seen_digit = True
            elif ch in "+-":
                if i > 0 and s[i - 1] not in "eE":  # a sign must be first, or right after e/E
                    return False
            elif ch in "eE":
                if seen_exp or not seen_digit:  # needs a number before it, and only one
                    return False
                seen_exp = True
                seen_digit = False  # the exponent needs its own digits
            elif ch == ".":
                if seen_dot or seen_exp:  # one dot, and never in the exponent
                    return False
                seen_dot = True
            else:
                return False
        return seen_digit
# @end


# @approach dfa
class Solution__Dfa:
    def isNumber(self, s: str) -> bool:
        transitions = {
            "start": {"sign": "sign", "digit": "int", "dot": "dot"},
            "sign": {"digit": "int", "dot": "dot"},
            "int": {"digit": "int", "dot": "frac", "exp": "exp"},
            "dot": {"digit": "frac"},  # a dot with no digits before it yet
            "frac": {"digit": "frac", "exp": "exp"},
            "exp": {"sign": "exp_sign", "digit": "exp_int"},
            "exp_sign": {"digit": "exp_int"},
            "exp_int": {"digit": "exp_int"},
        }

        def kind(ch: str) -> str:
            if ch.isdigit():
                return "digit"
            if ch in "+-":
                return "sign"
            if ch in "eE":
                return "exp"
            if ch == ".":
                return "dot"
            return "other"

        state = "start"
        for ch in s:
            state = transitions[state].get(kind(ch))
            if state is None:
                return False
        return state in ("int", "frac", "exp_int")
# @end
