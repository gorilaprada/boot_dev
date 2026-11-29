import type { CLICommand } from "./state.js";
import { commandExit } from "./command_exit.js";
import { commandHelp } from "./command_help.js";
import { commandMap, commandMapB } from "./command_map.js";
import { commandExplore } from "./command_explore.js";
import { commandCatch } from "./command_catch.js";
import { commandInspect } from "./command_inspect.js";
import { commandPokedex } from "./command_pokedex.js";


export function getCommands(): Record<string, CLICommand> {
  return {
    exit: {
      name: "exit",
      description: "Exit the Pokedex",
      callback: commandExit,
    },
    help: {
      name: "help",
      description: "Give help commands",
      callback: commandHelp,
    },
    map: {
      name: "map",
      description: "Give 20 locations or the next 20 locations",
      callback: commandMap,
    },
    mapb: {
      name: "mapb",
      description: "Give the previous 20 locations",
      callback: commandMapB,
    },
    explore: {
      name: "explore",
      description: "Show pokemon encounters in specified area",
      callback: commandExplore,
    },
    catch: {
      name: "catch",
      description: "Tries to catch a pokemon",
      callback: commandCatch,
    },
    inspect: {
      name: "inspect",
      description: "Inspect a catched Pokemon's information",
      callback: commandInspect,
    },
    pokedex: {
      name: "pokedex",
      description: "Show all caught pokemons",
      callback: commandPokedex,
    }
  };
}


