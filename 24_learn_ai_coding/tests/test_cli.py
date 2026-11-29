import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
INTERPRETER = ROOT / "sloperator.py"


def run_cli(*args: str) -> subprocess.CompletedProcess[str]:
    return subprocess.run(
        [sys.executable, str(INTERPRETER), *args], capture_output=True, encoding="utf-8"
    )


def test_runs_a_file():
    completed = run_cli(str(ROOT / "examples/hello.slop"))
    assert completed.returncode == 0
    assert completed.stdout == "hello, slop\n"
    assert completed.stderr == ""


def test_error_goes_to_stderr_after_earlier_output(tmp_path: Path):
    program = tmp_path / "boom.slop"
    program.write_text("hallucinate(“before”)✨\nhallucinate(missing)✨\n", encoding="utf-8")
    completed = run_cli(str(program))
    assert completed.returncode == 1
    assert completed.stdout == "before\n"
    assert completed.stderr == "SlopLang runtime error at line 2: undefined variable 'missing'\n"
    assert "Traceback" not in completed.stderr


def test_division_by_zero_reports_runtime_error_without_traceback(tmp_path: Path):
    program = tmp_path / "divide.slop"
    program.write_text(
        "hallucinate(“before”)✨\nslop divisor = 2 - 2✨\nhallucinate(7 / divisor)✨\n"
        "hallucinate(“after”)✨\n",
        encoding="utf-8",
    )
    completed = run_cli(str(program))
    assert completed.returncode == 1
    assert completed.stdout == "before\n"
    assert completed.stderr == "SlopLang runtime error at line 3: division by zero\n"
    assert "Traceback" not in completed.stderr
    assert "ZeroDivisionError" not in completed.stderr


def test_missing_file_and_usage():
    assert run_cli().returncode == 2
    assert run_cli("--check").returncode == 2
    missing = run_cli(str(ROOT / "nope.slop"))
    assert missing.returncode == 2
    assert "could not read" in missing.stderr


def test_check_valid_file_does_not_execute(tmp_path: Path):
    program = tmp_path / "valid.slop"
    program.write_text("hallucinate(“should not print”)✨\n", encoding="utf-8")
    completed = run_cli("--check", str(program))
    assert completed.returncode == 0
    assert completed.stdout == ""
    assert completed.stderr == ""


def test_check_reports_syntax_errors_without_executing(tmp_path: Path):
    program = tmp_path / "broken.slop"
    program.write_text("hallucinate(“before”)✨\nslop x✨\n", encoding="utf-8")
    completed = run_cli("--check", str(program))
    assert completed.returncode == 1
    assert completed.stdout == ""
    assert completed.stderr == (
        "SlopLang syntax error at line 2: "
        "expected '=' after variable name, an initializer is required, found '✨'\n"
    )


def test_check_ignores_runtime_errors(tmp_path: Path):
    program = tmp_path / "runtime.slop"
    program.write_text("hallucinate(1 / 0)✨\n", encoding="utf-8")
    completed = run_cli("--check", str(program))
    assert completed.returncode == 0
    assert completed.stdout == ""
    assert completed.stderr == ""


def test_check_flag_may_follow_the_file(tmp_path: Path):
    program = tmp_path / "valid.slop"
    program.write_text("slop x = 1✨\n", encoding="utf-8")
    completed = run_cli(str(program), "--check")
    assert completed.returncode == 0
    assert completed.stdout == ""
