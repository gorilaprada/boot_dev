from sloperator.runner import run_source


def run(source: str) -> str:
    result = run_source(source)
    assert result.stderr == "", result.stderr
    return result.stdout


def test_multiplication_binds_tighter_than_addition():
    # term() parses + and - by calling factor(), which parses * and /,
    # so multiplication is grouped into the operand before addition runs.
    assert run("hallucinate(1 + 2 * 3)✨") == "7\n"
    assert run("hallucinate(2 * 3 + 1)✨") == "7\n"
    assert run("hallucinate(1 + 2 * 3 + 4 * 5)✨") == "27\n"


def test_grouping_overrides_precedence():
    assert run("hallucinate((1 + 2) * 3)✨") == "9\n"
