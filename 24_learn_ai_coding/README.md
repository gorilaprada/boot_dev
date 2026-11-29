# Sloperator

A tree-walking interpreter for [SlopLang](docs/spec.md), written in Python.

## Quick Start

```bash
uv run sloperator.py examples/fib.slop   # run a program
uv run sloperator.py --check file.slop   # syntax check only
```

## Validation

```bash
uv run pytest              # tests
uv run ruff format --check # formatting
uv run ruff check          # linting
uv run ty check            # type checking
```

## Playground

```bash
uv run playground/server.py
```

Then open <http://localhost:8080>.

## Example

```slop
— Comments start with an em dash. Statements end with sparkles.
clanker describe(count) {
    vibe count > 1 {
        ship “big slop”✨
    } nah {
        ship “small slop”✨
    }
}

slop MAX = 3✨
slop count = 0✨

ralph count < MAX {
    hallucinate(describe(count))✨
    count = count + 1✨
}
```

Prints `small slop` twice, then `big slop`.

## Language

The full specification — tokens, values, variables, control flow, and functions
— lives in [docs/spec.md](docs/spec.md).

## Layout

`sloperator.py` is the CLI entrypoint. `sloperator/lexer/` turns source into
tokens, `sloperator/parser/` builds the AST, and `sloperator/evaluator/` walks
it; `sloperator/runner.py` chains the three stages. `examples/` holds sample
programs, `tests/` the pytest suite, and `playground/` a small web server and
editor page for running programs.
