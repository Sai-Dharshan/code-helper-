"""Helpers shared by every test_<slug>.py file."""
from __future__ import annotations

import importlib.util
import json
import re
from pathlib import Path
from types import ModuleType
from typing import Any, Dict, List

ROOT = Path(__file__).resolve().parents[1]
APPROACH = re.compile(r"^#\s*@approach\s+([a-z0-9-]+)\s*$", re.M)
CLASS = re.compile(r"^class\s+(\w+)", re.M)


def load_solution(slug: str) -> ModuleType:
    """Import solutions/python/<slug>.py (slugs contain hyphens)."""
    path = ROOT / "python" / f"{slug}.py"
    spec = importlib.util.spec_from_file_location(f"solution_{slug.replace('-', '_')}", path)
    assert spec and spec.loader, f"cannot load {path}"
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def approach_classes(slug: str) -> Dict[str, type]:
    """Map approach id -> the first class defined inside its region."""
    module = load_solution(slug)
    source = (ROOT / "python" / f"{slug}.py").read_text()
    out: Dict[str, type] = {}
    for match in APPROACH.finditer(source):
        region = source[match.end():source.find("# @end", match.end())]
        cls = CLASS.search(region)
        assert cls, f"approach {match.group(1)} in {slug}.py defines no class"
        out[match.group(1)] = getattr(module, cls.group(1))
    assert out, f"{slug}.py has no '# @approach' regions"
    return out


def load_cases(slug: str) -> Dict[str, Any]:
    return json.loads((ROOT / "cases" / f"{slug}.json").read_text())


def case_params(slug: str) -> List[Any]:
    """(approach_id, case) pairs, for pytest.mark.parametrize."""
    import pytest

    cases = load_cases(slug)["cases"]
    return [
        pytest.param(aid, case, id=f"{aid}:{case.get('name', i)}")
        for aid in approach_classes(slug)
        for i, case in enumerate(cases)
    ]
