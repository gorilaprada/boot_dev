# AGENTS.md

Sloperator: a tree-walking interpreter for SlopLang, a joke language with emoji
syntax. Pure Python 3.13, no runtime dependencies.

## Layout

- `sloperator.py` — CLI entrypoint (`--check` parses without executing).
- `sloperator/runner.py` — chains the stages and turns `SlopError` into a
  message plus exit code 1 (exit code 2 = usage or file error).
- `sloperator/lexer/` → `sloperator/parser/` → `sloperator/evaluator/` — source
  to tokens, tokens to AST, AST to output. Errors live in
  `sloperator/errors.py`.
- `examples/` — sample `.slop` programs; `tests/` — pytest suite;
  `playground/` — web editor and server on port 8080.

## Validation

Run all four from the project root before calling work done. Always use
`uv run`; the venv is managed by uv.

```bash
uv run pytest
uv run ruff format --check
uv run ruff check
uv run ty check
```

After any code change, run the formatter before the checks:

```bash
uv run ruff format
```

If it rewrites files, review the diff and rerun `uv run ruff format --check`
plus the other three checks. `ruff format` only fixes formatting; `ruff check`
findings (such as line length) still need a manual edit.

## Regression tests

Add a regression test whenever you fix a bug or change observable behavior — a
failing case that reproduces the problem, placed in the `tests/test_*.py` file
for the stage involved (lexer, parser, evaluator, errors, or CLI). Cover the
exact input that broke, not just the happy path.

- Error messages are asserted verbatim; update the expectations when wording
  changes.
- `tests/test_examples.py` auto-discovers `examples/*.slop` and requires each
  to exit 0 with non-empty stdout, so a new example must actually print
  something.
- Operator-precedence regressions go in `tests/test_comparisons.py`; run just
  that file with:

  ```bash
  uv run pytest tests/test_comparisons.py
  ```

## Language behavior

`docs/spec.md` is the authoritative spec for tokens, values, scoping, control
flow, functions, operators, precedence, and error format. Read it before
changing the lexer, parser, or evaluator, and update it when behavior changes.
