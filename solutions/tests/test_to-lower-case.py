import pytest

from solution_loader import approach_classes, case_params, cross_check, run_case

SLUG = "to-lower-case"
APPROACHES = approach_classes(SLUG)


@pytest.mark.parametrize("approach,case", case_params(SLUG))
def test_cases(approach, case):
    run_case(SLUG, approach, case)

def test_every_printable_ascii():
    s = "".join(chr(c) for c in range(32, 127))
    for cls in APPROACHES.values():
        assert cls().toLowerCase(s) == s.lower()
