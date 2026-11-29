from sloperator.runner import run_source


def run(source: str) -> str:
    result = run_source(source)
    assert result.stderr == "", result.stderr
    return result.stdout


def test_assignment_in_nested_block_updates_nearest_binding():
    source = (
        "slop score = 1✨\n"
        "{\n"
        "    slop score = 2✨\n"
        "    {\n"
        "        score = 3✨\n"
        "    }\n"
        "    hallucinate(score)✨\n"
        "}\n"
        "hallucinate(score)✨\n"
    )
    assert run(source) == "3\n1\n"


def test_assignment_in_nested_block_does_not_touch_global():
    source = (
        "slop score = 1✨\n"
        "{\n"
        "    slop score = 2✨\n"
        "    {\n"
        "        score = 3✨\n"
        "    }\n"
        "}\n"
        "hallucinate(score)✨\n"
    )
    assert run(source) == "1\n"


def test_assignment_in_nested_block_updates_outer_binding_when_not_shadowed():
    source = (
        "slop score = 1✨\n"
        "{\n"
        "    {\n"
        "        score = 3✨\n"
        "    }\n"
        "    hallucinate(score)✨\n"
        "}\n"
        "hallucinate(score)✨\n"
    )
    assert run(source) == "3\n3\n"
