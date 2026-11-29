import pytest

from sloperator.errors import SlopSyntaxError
from sloperator.lexer import TokenType, tokenize
from sloperator.parser import parse
from sloperator.parser.ast import Assign, Binary, ExprStmt, Literal, VarDecl, Variable


def parse_source(source: str):
    return parse(tokenize(source))


def test_plus_equal_is_a_single_token():
    assert [token.type for token in tokenize("n += 1✨")] == [
        TokenType.IDENTIFIER,
        TokenType.PLUS_EQUAL,
        TokenType.NUMBER,
        TokenType.SPARKLES,
        TokenType.EOF,
    ]


def test_plus_equal_lexeme_is_kept():
    assert tokenize("n += 1✨")[1].lexeme == "+="


def test_plus_equal_does_not_break_plus():
    assert [token.type for token in tokenize("1 + 2")] == [
        TokenType.NUMBER,
        TokenType.PLUS,
        TokenType.NUMBER,
        TokenType.EOF,
    ]


def test_plus_equal_parses_as_an_assignment_statement():
    (statement,) = parse_source("n += 3 * 4✨")
    assert isinstance(statement, Assign)
    assert statement.name.lexeme == "n"
    assert statement.operator.type is TokenType.PLUS_EQUAL


def test_plus_equal_keeps_the_right_hand_expression_tree():
    (statement,) = parse_source("n += 3 * 4✨")
    assert isinstance(statement, Assign)
    value = statement.value
    assert isinstance(value, Binary) and value.operator.type is TokenType.STAR
    assert isinstance(value.left, Literal) and value.left.value == 3
    assert isinstance(value.right, Literal) and value.right.value == 4


def test_plus_equal_accepts_any_expression_on_the_right():
    (statement,) = parse_source("n += a + b✨")
    assert isinstance(statement, Assign)
    assert isinstance(statement.value, Binary)
    assert isinstance(statement.value.left, Variable)


def test_plus_equal_is_a_statement_not_an_expression():
    with pytest.raises(SlopSyntaxError, match=r"expected '\)' after arguments, found '\+='"):
        parse_source("hallucinate(n += 1)✨")


def test_plus_equal_requires_a_terminator():
    with pytest.raises(
        SlopSyntaxError, match=r"expected ✨ after assignment, but reached end of file"
    ):
        parse_source("n += 1")


def test_plus_equal_requires_a_right_hand_expression():
    with pytest.raises(SlopSyntaxError, match=r"expected an expression, found '✨'"):
        parse_source("n += ✨")


def test_plus_equal_requires_a_name_on_the_left():
    with pytest.raises(SlopSyntaxError, match=r"expected ✨ after expression, found '\+='"):
        parse_source("1 += 2✨")


def test_plus_equal_works_inside_blocks_and_functions():
    (declaration,) = parse_source("clanker bump(n) { n += 1✨ }")
    (statement,) = declaration.body.statements
    assert isinstance(statement, Assign) and statement.operator.type is TokenType.PLUS_EQUAL

    (block,) = parse_source("{ n += 1✨ }")
    (statement,) = block.statements
    assert isinstance(statement, Assign) and statement.operator.type is TokenType.PLUS_EQUAL


def test_plain_assignment_still_parses():
    (statement,) = parse_source("n = 1✨")
    assert isinstance(statement, Assign) and statement.operator.type is TokenType.EQUAL


def test_plus_equal_does_not_change_declarations():
    (declaration,) = parse_source("slop n = 1✨")
    assert isinstance(declaration, VarDecl)
    with pytest.raises(SlopSyntaxError, match=r"expected '=' after variable name"):
        parse_source("slop n += 1✨")


def test_plus_equal_expression_statement_is_not_mistaken_for_assignment():
    (statement,) = parse_source("n + 1✨")
    assert isinstance(statement, ExprStmt)
    assert isinstance(statement.expression, Binary)
