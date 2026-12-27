"""Optional CHEMVERSE FastAPI Scientific Verification Server.

Runs alongside the standalone Vite frontend using installed Python packages
(fastapi, uvicorn, sympy, numpy, pydantic). RDKit is probed optionally and
never required for startup.
"""
from __future__ import annotations

import importlib.util
import re
from math import gcd
from functools import reduce
from typing import Dict, List

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

try:
    import sympy as sp
    HAS_SYMPY = True
except ImportError:
    HAS_SYMPY = False

HAS_NUMPY = importlib.util.find_spec("numpy") is not None
HAS_RDKIT = importlib.util.find_spec("rdkit") is not None

app = FastAPI(title="CHEMVERSE Scientific Backend", version="1.0.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


class EquationRequest(BaseModel):
    equation: str


def _parse_formula(formula: str) -> Dict[str, int]:
    tokens = re.findall(r"([A-Z][a-z]?|\(|\)|\[|\]|\d+)", formula.strip())
    stack: List[Dict[str, int]] = [{}]
    i = 0
    while i < len(tokens):
        tok = tokens[i]
        if tok in ("(", "["):
            stack.append({})
            i += 1
        elif tok in (")", "]"):
            if len(stack) < 2:
                raise ValueError(f"Unmatched bracket in {formula}")
            i += 1
            mult = int(tokens[i]) if i < len(tokens) and tokens[i].isdigit() else 1
            if i < len(tokens) and tokens[i].isdigit():
                i += 1
            grp = stack.pop()
            for el, cnt in grp.items():
                stack[-1][el] = stack[-1].get(el, 0) + cnt * mult
        elif tok[0].isupper():
            i += 1
            mult = int(tokens[i]) if i < len(tokens) and tokens[i].isdigit() else 1
            if i < len(tokens) and tokens[i].isdigit():
                i += 1
            stack[-1][tok] = stack[-1].get(tok, 0) + mult
        else:
            raise ValueError(f"Unexpected token '{tok}' in {formula}")
    if len(stack) != 1:
        raise ValueError(f"Unclosed bracket in {formula}")
    return stack[0]


@app.get("/api/health")
def health():
    return {
        "status": "ok",
        "version": "1.0.0",
        "sympy": HAS_SYMPY,
        "numpy": HAS_NUMPY,
        "rdkit": HAS_RDKIT,
    }


@app.post("/api/balance")
def balance(req: EquationRequest):
    if not HAS_SYMPY:
        raise HTTPException(status_code=501, detail="SymPy is not installed in this environment.")
    norm = re.sub(r"[⇌⇄↔→=]|=>|-->", "->", req.equation)
    parts = norm.split("->")
    if len(parts) != 2:
        raise HTTPException(status_code=400, detail="Equation must contain a single reaction arrow.")

    lhs = [re.sub(r"^\d+\s+", "", s.strip()) for s in parts[0].split("+") if s.strip()]
    rhs = [re.sub(r"^\d+\s+", "", s.strip()) for s in parts[1].split("+") if s.strip()]
    if not lhs or not rhs:
        raise HTTPException(status_code=400, detail="Missing reactants or products.")

    try:
        species = [_parse_formula(s) for s in lhs + rhs]
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))

    elements = sorted({el for sp_map in species for el in sp_map})
    rows = []
    for el in elements:
        row = [sp_map.get(el, 0) * (1 if idx < len(lhs) else -1) for idx, sp_map in enumerate(species)]
        rows.append(row)

    nullspace = sp.Matrix(rows).nullspace()
    if not nullspace:
        raise HTTPException(status_code=422, detail="No non-trivial stoichiometric solution found.")

    vec = nullspace[0]
    lcm_den = reduce(lambda a, b: a * b // gcd(a, b), [int(v.q) for v in vec], 1)
    coeffs = [int(v * lcm_den) for v in vec]
    if all(c <= 0 for c in coeffs):
        coeffs = [-c for c in coeffs]
    if any(c <= 0 for c in coeffs):
        raise HTTPException(status_code=422, detail="Negative or zero coefficient encountered.")

    fmt = lambda c, s: s if c == 1 else f"{c} {s}"
    l_str = " + ".join(fmt(c, s) for c, s in zip(coeffs[: len(lhs)], lhs))
    r_str = " + ".join(fmt(c, s) for c, s in zip(coeffs[len(lhs) :], rhs))
    return {"balanced": f"{l_str} → {r_str}", "coefficients": coeffs, "engine": "sympy-nullspace"}
