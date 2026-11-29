import { createInterface, Interface } from "readline";
import { getCommands } from "./command.js";
import { PokeAPI } from "./pokeapi.js";
import type { Pokemon } from "./pokeapi.js";

//==============
// Types
//==============
export type CLICommand = {
  name: string;
  description: string;
  callback: (state: State, ...args: string[]) => Promise<void>;
}

export type State = {
  readline: Interface;
  commands: Record<string, CLICommand>;
  pokeAPI: PokeAPI;
  nextLocationsURL: string | null;
  prevLocationsURL: string | null;
  pokedex: Record<string, Pokemon>
}

//==============
// Function
//==============
export function initState(interval: number): State {
  const rl = createInterface({
    input: process.stdin,
    output: process.stdout,
    prompt: "Pokedex >",
  });

  return {
    readline: rl,
    commands: getCommands(),
    pokeAPI: new PokeAPI(interval),
    nextLocationsURL: null,
    prevLocationsURL: null,
    pokedex: {},
  }
}
