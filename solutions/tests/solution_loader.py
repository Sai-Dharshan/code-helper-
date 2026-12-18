"""Helpers shared by every test_<slug>.py file.

solutions/cases/<slug>.json:
  {
    "method": "candy",                 # method on the Solution class
    "args": ["list", "int"],           # optional per-argument kinds (default "value")
    "returns": "list",                 # optional return kind (default "value")
    "inplace": 0,                      # optional: compare this argument after the call
    "compare": "exact",                # exact | unordered | unordered-nested | approx | one-of
    "cases": [{ "name": "example 1", "args": [...], "expected": ... }]
  }
Design problems use "class": "MinStack" and cases of
  { "ops": ["MinStack", "push", ...], "args": [[], [1], ...], "expected": [null, null, ...] }

Kinds: value, list (ListNode), tree (TreeNode, level order), cycle ([values, pos]),
random-list ([[val, random_index], ...]), tree-inorder (return only: in-order values).
"""
from __future__ import annotations

import copy
import importlib.util
import json
import math
import re
from pathlib import Path
from types import ModuleType
from typing import Any, Dict, List

import structures as S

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


# ---------------- conversions ----------------

def to_py(kind: str, value: Any) -> Any:
    if kind == "list":
        return S.build_list(value)
    if kind == "tree":
        return S.build_tree(value)
    if kind == "cycle":
        return S.build_cycle(value[0], value[1])
    if kind == "random-list":
        return S.build_random_list(value)
    return value


def from_py(kind: str, value: Any) -> Any:
    if kind == "list":
        return S.to_array(value)
    if kind == "tree":
        return S.tree_to_list(value)
    if kind == "random-list":
        return S.random_list_to_pairs(value)
    if kind == "tree-inorder":  # any valid BST shape is accepted: compare the in-order values
        out: List[Any] = []

        def walk(node: Any) -> None:
            if node:
                walk(node.left)
                out.append(node.val)
                walk(node.right)

        walk(value)
        return out
    return value


def same(actual: Any, expected: Any, mode: str = "exact") -> bool:
    if mode == "one-of":  # several answers are valid; expected lists them all
        return actual in expected
    if mode == "approx":
        return math.isclose(actual, expected, rel_tol=1e-6, abs_tol=1e-5)
    if mode == "unordered":
        return sorted(map(json.dumps, actual)) == sorted(map(json.dumps, expected))
    if mode == "unordered-nested":
        norm = lambda xs: sorted(json.dumps(sorted(x)) for x in xs)  # noqa: E731
        return norm(actual) == norm(expected)
    return actual == expected


def call(slug: str, cls: type, args: List[Any]) -> Any:
    """Call one approach on raw JSON-style args; returns the JSON-style result."""
    spec = load_cases(slug)
    kinds = spec.get("args", [])
    py_args = [to_py(kinds[i] if i < len(kinds) else "value", a) for i, a in enumerate(copy.deepcopy(args))]
    out = getattr(cls(), spec["method"])(*py_args)
    if spec.get("inplace") is not None:
        i = spec["inplace"]
        return from_py(kinds[i] if i < len(kinds) else "value", py_args[i])
    return from_py(spec.get("returns", "value"), out)


def run_ops(cls: type, case: Dict[str, Any]) -> List[Any]:
    ops, args = case["ops"], copy.deepcopy(case["args"])
    obj = cls(*args[0])
    out: List[Any] = [None]
    for op, a in zip(ops[1:], args[1:]):
        out.append(getattr(obj, op)(*a))
    return out


def run_case(slug: str, approach: str, case: Dict[str, Any]) -> None:
    spec = load_cases(slug)
    cls = approach_classes(slug)[approach]
    if "ops" in case:
        actual = run_ops(cls, case)
        assert actual == case["expected"], (case.get("name"), actual)
        return
    actual = call(slug, cls, case["args"])
    assert same(actual, case["expected"], spec.get("compare", "exact")), (case.get("name"), actual, case["expected"])


def cross_check(slug: str, make_args, trials: int = 200, reference: str = "brute-force", seed: int = 0) -> None:
    """Every approach must agree with `reference` on `trials` random inputs."""
    import random

    spec = load_cases(slug)
    rng = random.Random(seed or len(slug))
    classes = approach_classes(slug)
    for _ in range(trials):
        args = make_args(rng)
        expected = call(slug, classes[reference], args)
        for aid, cls in classes.items():
            actual = call(slug, cls, args)
            assert same(actual, expected, spec.get("compare", "exact")), (aid, args, actual, expected)
