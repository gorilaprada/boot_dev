import pytest

from sloperator.runner import run_source


def run(source: str) -> str:
    result = run_source(source)
    assert result.stderr == "", result.stderr
    return result.stdout


def fails(source: str) -> str:
    result = run_source(source)
    assert result.exit_code == 1
    return result.stderr.rstrip("\n")


def test_plus_equal_adds_to_the_current_value():
    assert run("slop n = 2✨\nn += 3 * 4✨\nhallucinate(n)✨") == "14\n"


def test_plus_equal_evaluates_the_right_hand_side_first():
    # `n += n * 2` must read the old `n` (2) on the right, not the updated one.
    assert run("slop n = 2✨\nn += n * 2✨\nhallucinate(n)✨") == "6\n"


def test_plus_equal_accumulates_across_statements():
    assert run("slop n = 0✨\nn += 1✨\nn += 2✨\nn += 3✨\nhallucinate(n)✨") == "6\n"


def test_plus_equal_accepts_negative_and_grouped_operands():
    assert run("slop n = 10✨\nn += -4✨\nhallucinate(n)✨") == "6\n"
    assert run("slop n = 10✨\nn += (1 + 2) * 3✨\nhallucinate(n)✨") == "19\n"


def test_plus_equal_joins_strings():
    assert run("slop s = “slop”✨\ns += “ lang”✨\nhallucinate(s)✨") == "slop lang\n"


def test_plus_equal_joins_strings_with_an_expression():
    assert run("slop s = “a”✨\nslop t = “b”✨\ns += t + “c”✨\nhallucinate(s)✨") == "abc\n"


def test_plus_equal_updates_the_nearest_binding():
    source = (
        "slop score = 1✨\n"
        "{\n"
        "    slop score = 2✨\n"
        "    {\n"
        "        score += 10✨\n"
        "    }\n"
        "    hallucinate(score)✨\n"
        "}\n"
        "hallucinate(score)✨\n"
    )
    assert run(source) == "12\n1\n"


def test_plus_equal_updates_an_outer_binding_when_not_shadowed():
    source = "slop score = 1✨\n{\n    {\n        score += 10✨\n    }\n}\nhallucinate(score)✨\n"
    assert run(source) == "11\n"


def test_plus_equal_updates_a_parameter():
    source = """clanker bump(n) {
    n += 100✨
    ship n✨
}
slop n = 1✨
hallucinate(bump(5))✨
hallucinate(n)✨"""
    assert run(source) == "105\n1\n"


def test_plus_equal_works_in_a_loop():
    source = """slop total = 0✨
slop i = 0✨
ralph i < 4 {
    total += i✨
    i += 1✨
}
hallucinate(total)✨"""
    assert run(source) == "6\n"


def test_plus_equal_on_undefined_name_is_a_runtime_error():
    assert fails("n += 1✨") == "SlopLang runtime error at line 1: undefined variable 'n'"


def test_plus_equal_on_loadbearing_binding_is_a_runtime_error():
    assert fails("loadbearing x = 1✨\nx += 2✨") == (
        "SlopLang runtime error at line 2: cannot assign to loadbearing 'x'"
    )


def test_plus_equal_on_a_clanker_name_is_a_runtime_error():
    assert fails("clanker f() {\n}\nf += 1✨") == (
        "SlopLang runtime error at line 3: "
        "operands of '+=' must both be numbers or both be strings, got clanker and number"
    )


@pytest.mark.parametrize(
    ("source", "message"),
    [
        (
            "slop n = 1✨\nn += “a”✨",
            "operands of '+=' must both be numbers or both be strings, got number and string",
        ),
        (
            "slop s = “a”✨\ns += 1✨",
            "operands of '+=' must both be numbers or both be strings, got string and number",
        ),
        (
            "slop b = ✅✨\nb += ✅✨",
            "operands of '+=' must both be numbers or both be strings, got boolean and boolean",
        ),
        (
            "slop n = 1✨\nn += ✅✨",
            "operands of '+=' must both be numbers or both be strings, got number and boolean",
        ),
    ],
)
def test_plus_equal_with_incompatible_types_is_a_runtime_error(source: str, message: str):
    assert fails(source) == f"SlopLang runtime error at line 2: {message}"


def test_plus_equal_does_not_change_the_variable_when_it_fails():
    result = run_source("slop n = 1✨\nn += “a”✨\nhallucinate(n)✨")
    assert result.stdout == ""
    assert result.exit_code == 1


def test_plus_equal_keeps_output_before_the_error():
    result = run_source("hallucinate(“before”)✨\nmissing += 1✨")
    assert result.stdout == "before\n"
    assert result.stderr == "SlopLang runtime error at line 2: undefined variable 'missing'\n"


def test_plus_equal_does_not_affect_plain_assignment():
    assert run("slop n = 1✨\nn = n + 1✨\nhallucinate(n)✨") == "2\n"
