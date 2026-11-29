import type { CLICommand, State } from "./state.js";


export async function commandHelp(state: State): Promise<void> {
  console.log("Welcome to the Pokedex!");
  console.log("=======================");
  console.log("Usage:")

  Object.values(state.commands).forEach((command: CLICommand): void => {
    console.log(`  ${command.name}: ${command.description}`);
  })
}
