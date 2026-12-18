import pytest

from solution_loader import approach_classes, case_params, cross_check, run_case

SLUG = "integer-to-roman"
APPROACHES = approach_classes(SLUG)


@pytest.mark.parametrize("approach,case", case_params(SLUG))
def test_cases(approach, case):
    run_case(SLUG, approach, case)

def test_every_number_round_trips():
    values = {"I": 1, "V": 5, "X": 10, "L": 50, "C": 100, "D": 500, "M": 1000}

    def parse(roman):
        total = 0
        for a, b in zip(roman, roman[1:] + " "):
            total += -values[a] if b != " " and values[a] < values[b] else values[a]
        return total

    for num in range(1, 4000):
        results = {cls().intToRoman(num) for cls in APPROACHES.values()}
        assert len(results) == 1
        assert parse(results.pop()) == num
