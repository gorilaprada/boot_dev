# Parser conventions

## One method per grammar rule

Each rule in the grammar in `docs/spec.md` gets its own method, named after the
rule (`logic_or`, `comparison`, `term`, `factor`, `unary`, `call`, `primary`,
`if_stmt`, `var_decl`, …). A method parses exactly one rule and delegates to
the next rule down; it does not inline a sibling rule's logic.

- Keep the precedence chain in `expression()` → `logic_or` → `logic_and` →
  `equality` → `comparison` → `term` → `factor` → `unary` → `call` →
  `primary` matching the spec's precedence table. Adding an operator means
  adding it to the correct level, not to a catch-all.
- When a rule needs a helper for a repeated tail, name it after the rule it
  serves (`factor_tail`) rather than inventing a new grammar concept.
- A rule that is only ever reached from one parent still gets its own method
  (`parameters`, `arguments`), so the parent reads as the grammar line.
- `top_level` and `declaration` are the only dispatchers; they choose a rule
  and hand off immediately.

## Syntax errors describe what token was found

Every syntax error must say what was expected **and** what was actually found.
Route all of them through `self.error(token, message)` — it appends
`, found '<lexeme>'`, or `, but reached end of file` at EOF. Never raise
`SlopSyntaxError` directly with a bare "expected X" message.

```python
self.expect(TokenType.EQUAL, "expected '=' after variable name, an initializer is required")
# -> SlopLang syntax error at line 2: expected '=' after variable name, an initializer is required, found '✨'
```

- Use `self.expect(...)` for required tokens and `self.error(...)` for
  unexpected tokens in `primary`.
- Messages name the literal token in quotes (`'('`, `'✨'`) and the construct
  being parsed (`after vibe condition`, `after arguments`).
- Report the line of the offending token, not the start of the statement.
- `tests/test_parser.py::test_syntax_errors` and
  `tests/test_cli.py::test_check_reports_syntax_errors_without_executing`
  assert exact message text — update them when a message changes.
