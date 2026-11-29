import type { State } from "./state.js";

//==============
// REPL function
//==============
export async function startREPL(state: State): Promise<void> {
  const rl = state.readline;
  rl.prompt();

  rl.on("line", async (input: string): Promise<void> => {
    const cleanedInput = cleanInput(input);

    if (cleanedInput.length === 0) {
      rl.prompt();
      return;
    }

    const command = cleanedInput[0];
    const args = cleanedInput.slice(1);
    const commandRec = state.commands;

    try {
      if (command in commandRec) {
        await commandRec[command].callback(state, ...args);
      } else {
        console.log("Unknown command");
      }

    } catch (err) {
      console.log("Error: ", err);
    } finally {
      rl.prompt();
    }
  })
}

//==============
// REPL helper functions
//==============
export function cleanInput(input: string): string[] {
  const output = input
    .toLowerCase()
    .split(" ")
    .filter((str: string) => str !== "");

  return output;
}

