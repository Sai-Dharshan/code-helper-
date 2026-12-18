import pytest

from solution_loader import approach_classes, case_params, cross_check, run_case

SLUG = "day-of-the-week"
APPROACHES = approach_classes(SLUG)


@pytest.mark.parametrize("approach,case", case_params(SLUG))
def test_cases(approach, case):
    run_case(SLUG, approach, case)

def test_randomized_cross_check():
    import datetime
    names = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]
    start = datetime.date(1971, 1, 1).toordinal()
    end = datetime.date(2100, 12, 31).toordinal()
    import random
    rng = random.Random(1185)
    for _ in range(300):
        d = datetime.date.fromordinal(rng.randint(start, end))
        for cls in APPROACHES.values():
            assert cls().dayOfTheWeek(d.day, d.month, d.year) == names[d.weekday()], d
