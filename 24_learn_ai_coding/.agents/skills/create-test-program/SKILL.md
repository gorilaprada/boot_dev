---
name: create-test-program
description: Add a SlopLang example program and an exact-output test for a language feature
---

# Create Test Program

Given a language feature (for example "unary `!`", "`nah` branches", or
"string escapes"), add a runnable example and pin its exact output.

## Steps

1. Read `docs/spec.md` and find the section that defines the feature. Use the
   spec's wording, syntax, and edge cases; do not invent behavior. If the spec
   is silent or ambiguous, stop and ask instead of guessing.
2. Pick a short, descriptive file name in `examples/`, e.g.
   `examples/not_operator.slop`. Do not reuse an existing example's name.
3. Write the example:
   - Start with a `—` comment naming the feature.
   - Exercise the feature directly, including at least one edge case from the
     spec (precedence, short-circuiting, truncation, shadowing, and so on).
   - Use `hallucinate(...)✨` for every observable result so the output is
     deterministic and non-empty.
   - Follow the spec exactly: smart quotes `“ ”`, em dash `—`, `✨` after
     declarations, assignments, `ship`, and expression statements, and no `✨`
     after a block's closing brace.
4. Run it and capture the real output:

   ```bash
   uv run sloperator.py examples/<name>.slop
   ```

   Confirm the output matches what the spec says it should be. If it does not,
   that is a bug — report it rather than encoding the wrong output in a test.
5. Add an exact-output test to `tests/test_example_outputs.py`, keyed by the
   example's stem, with the expected stdout as a triple-quoted string. Keep the
   file's existing structure and helpers; add a new entry rather than a new
   test function.
6. Validate with the `validate` skill (`uv run pytest`,
   `uv run ruff format --check`, `uv run ruff check`, `uv run ty check`).

## Notes

- `tests/test_examples.py` already checks that every `examples/*.slop` exits 0
  with non-empty stdout; the exact-output test is what pins the text.
- Expected output is asserted verbatim, including blank lines and trailing
  newlines. Copy it from the interpreter, then read it against the spec.
- Do not change the interpreter or the spec as part of this skill unless the
  user asks; this skill only adds examples and tests.
