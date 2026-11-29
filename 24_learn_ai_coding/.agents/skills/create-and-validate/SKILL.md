---
name: create-and-validate
description: Add a SlopLang example program with an exact-output test, then run the full validation suite
---

# Create and Validate

End-to-end workflow for adding a runnable example for a language feature and
proving the project is still green. This skill only sequences two existing
skills; it does not restate their instructions.

## Steps

1. Load the `create-test-program` skill and follow it to add the example and
   its exact-output test.
2. Load the `validate` skill and follow it to run the full check suite.
3. Report the example file added, the test entry added, and the pass/fail
   status of each check.

## Notes

- If `create-test-program` stops to ask a question (for example, the spec is
  silent on the feature), stop there and ask the user before validating.
- If validation fails, report the failures as `validate` describes; do not
  start fixing them unless the user asks.
