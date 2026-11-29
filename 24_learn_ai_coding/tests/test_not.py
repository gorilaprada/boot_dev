import pytest

from sloperator.runner import run_source


def run(source: str) -> str:
    result = run_source(source)
    assert result.stderr == "", result.stderr
    return result.stdout


def fails(source: str) -> str:
    result = run_source(source)
    assert result.stdout == ""
    assert result.exit_code == 1
    return result.stderr.rstrip("\n")


def test_not_flips_booleans():
    assert run("hallucinate(!✅, !❌, !!✅)✨") == "❌ ✅ ✅\n"


@pytest.mark.parametrize(
    ("expression", "expected"),
    [
        ("!✅", "❌"),
        ("!❌", "✅"),
        ("!!✅", "✅"),
        ("!!❌", "❌"),
        ("!!!✅", "❌"),
        ("!(1 < 2)", "❌"),
        ("!✅ == ❌", "✅"),
        ("!❌ && ✅", "✅"),
        ("!❌ || ❌", "✅"),
    ],
)
def test_not_expression(expression: str, expected: str):
    assert run(f"hallucinate({expression})✨") == f"{expected}\n"


def test_not_binds_tighter_than_equality():
    # `!✅ == ❌` groups as `(!✅) == ❌`, not `!(✅ == ❌)`.
    assert run("hallucinate(!✅ == ❌)✨") == "✅\n"


def test_not_works_on_variables_and_conditions():
    source = (
        "slop flag = ✅✨\n"
        "vibe !flag {\n"
        "    hallucinate(“off”)✨\n"
        "} nah {\n"
        "    hallucinate(“on”)✨\n"
        "}\n"
    )
    assert run(source) == "on\n"


def test_not_rejects_non_booleans():
    assert fails("hallucinate(!1)✨") == (
        "SlopLang runtime error at line 1: operand of unary '!' must be a boolean, got number"
    )
    assert fails("hallucinate(!“slop”)✨") == (
        "SlopLang runtime error at line 1: operand of unary '!' must be a boolean, got string"
    )


def test_bang_equal_still_lexes_as_one_operator():
    assert run("hallucinate(1 != 2)✨") == "✅\n"
