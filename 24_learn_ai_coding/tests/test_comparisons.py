import pytest

from sloperator.runner import run_source


def run(source: str) -> str:
    result = run_source(source)
    assert result.stderr == "", result.stderr
    return result.stdout


def test_equality_binds_looser_than_comparison():
    # equality() must call comparison(), not the other way around: `1 < 2 == ✅`
    # groups as `(1 < 2) == ✅`. When the chain was inverted, `1 < (2 == ✅)`
    # compared a number with a boolean and failed at runtime.
    assert run("hallucinate(1 < 2 == ✅)✨") == "✅\n"


@pytest.mark.parametrize(
    ("expression", "expected"),
    [
        ("1 < 2 == ✅", "✅"),
        ("1 > 2 == ❌", "✅"),
        ("1 < 2 != ❌", "✅"),
        ("1 <= 1 == ✅", "✅"),
        ("2 >= 3 == ✅", "❌"),
        ("1 < 2 == 3 < 4", "✅"),
        ("1 + 1 == 2", "✅"),
        ("1 + 1 < 3 == ✅", "✅"),
        ("✅ && 1 < 2 == ✅", "✅"),
        ("❌ || 1 < 2 == ✅", "✅"),
    ],
)
def test_comparison_and_equality_precedence(expression: str, expected: str):
    assert run(f"hallucinate({expression})✨") == f"{expected}\n"


def test_grouping_overrides_comparison_precedence():
    assert run("hallucinate((1 < 2) == ✅)✨") == "✅\n"
    assert run("hallucinate(1 < 2 == (1 < 2))✨") == "✅\n"
