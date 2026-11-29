import { cleanInput } from "./repl.js";
import { describe, expect, test } from "vitest";

describe.each([
  {
    input: " hello world ",
    expected: ["hello", "world"],
  },
  {
    input: " this is sOme crAzy lonG string                 ",
    expected: ["this", "is", "some", "crazy", "long", "string"],
  },
  {
    input: "split + the + g dude",
    expected: ["split", "+", "the", "+", "g", "dude"],
  }
])("cleanInput($input)", ({ input, expected }) => {
  test(`Expected: ${expected}`, () => {
    const actual = cleanInput(input);
    expect(actual).toHaveLength(expected.length);
    for (const i in expected) {
      expect(actual[i]).toBe(expected[i]);
    }
  });
});
