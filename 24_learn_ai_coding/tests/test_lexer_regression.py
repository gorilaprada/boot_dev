"""Regression guards for lexer error coverage.

`test_lexer.py` hard-codes its error cases, so a new entry in a lexer lookup
table could ship without a test. These tests derive their cases from the
tables themselves.
"""

import pytest

from sloperator.errors import LexicalError
from sloperator.lexer import tokenize
from sloperator.lexer.scanner import UNSUPPORTED_CHARS


@pytest.mark.parametrize(("char", "message"), sorted(UNSUPPORTED_CHARS.items()))
def test_every_unsupported_char_raises_its_message(char: str, message: str):
    with pytest.raises(LexicalError) as info:
        tokenize(f"x{char}")
    assert info.value.line == 1
    assert info.value.message == message
