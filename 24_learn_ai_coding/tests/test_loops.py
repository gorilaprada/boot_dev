from sloperator.runner import run_source


def run(source: str) -> str:
    result = run_source(source)
    assert result.stderr == "", result.stderr
    return result.stdout


def test_ralph_does_not_run_when_condition_is_false():
    source = "ralph ❌ {\n    hallucinate(“never”)✨\n}\n"
    assert run(source) == ""
