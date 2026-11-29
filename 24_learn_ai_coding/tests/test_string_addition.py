import pytest

from sloperator.runner import run_source


def run(source: str) -> str:
    result = run_source(source)
    assert result.stderr == "", result.stderr
    return result.stdout


@pytest.mark.parametrize(
    ("expression", "expected"),
    [
        ("“” + “slop”", "slop"),
        ("“slop” + “”", "slop"),
        ("“café” + “✨”", "café✨"),
    ],
)
def test_string_addition(expression: str, expected: str):
    assert run(f"hallucinate({expression})✨") == f"{expected}\n"


def test_empty_string_is_a_valid_operand():
    assert run("hallucinate(“” + “”)✨") == "\n"


def test_string_addition_keeps_unicode_intact():
    # Concatenation must not normalize, re-encode, or strip non-ASCII text.
    assert run("hallucinate(“café” + “✨”)✨") == "café✨\n"
    assert run("hallucinate(“✨” + “café”)✨") == "✨café\n"
