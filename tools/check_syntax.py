#!/usr/bin/env python3
"""Syntax gate for shipped JavaScript and Python maintenance scripts.

Run from the repository root: python3 tools/check_syntax.py
Requires Node.js for JavaScript checks. Does not execute application code.
"""
from pathlib import Path
import py_compile
import subprocess
import sys

ROOT = Path(__file__).resolve().parent.parent
errors = []
js_files = sorted([*ROOT.glob('js/*.js'), *ROOT.glob('*.js'), *ROOT.glob('tools/*.mjs')])
for path in js_files:
    result = subprocess.run(['node', '--check', str(path)], cwd=ROOT, text=True, capture_output=True)
    if result.returncode:
        errors.append(f'JavaScript syntax: {path.relative_to(ROOT)}\n{result.stdout}{result.stderr}')
    else:
        print(f'[OK] JS {path.relative_to(ROOT)}')

py_files = sorted(ROOT.glob('tools/*.py'))
for path in py_files:
    try:
        compile(path.read_text(encoding='utf-8'), str(path), 'exec')
        print(f'[OK] PY {path.relative_to(ROOT)}')
    except (SyntaxError, UnicodeDecodeError) as exc:
        errors.append(f'Python syntax: {path.relative_to(ROOT)}: {exc}')

if errors:
    print('\n'.join(errors), file=sys.stderr)
    raise SystemExit(1)
print(f'Syntax gate passed: {len(js_files)} JavaScript files, {len(py_files)} Python files.')
