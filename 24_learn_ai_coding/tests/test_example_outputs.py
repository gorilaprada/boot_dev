"""Every program in examples/ must print exactly the expected output."""

from pathlib import Path

import pytest

from sloperator.runner import run_source

EXAMPLES_DIR = Path(__file__).resolve().parent.parent / "examples"

EXPECTED_OUTPUTS: dict[str, str] = {
    "equality": """\
✅
❌
❌
✅
✅
✅
✅
❌
✅
""",
    "short-circuit": """\
❌
✅
""",
}


@pytest.mark.parametrize("stem", sorted(EXPECTED_OUTPUTS))
def test_example_output(stem: str):
    path = EXAMPLES_DIR / f"{stem}.slop"
    result = run_source(path.read_text(encoding="utf-8"))
    assert result.stderr == ""
    assert result.exit_code == 0
    assert result.stdout == EXPECTED_OUTPUTS[stem]
