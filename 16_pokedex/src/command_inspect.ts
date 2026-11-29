import { State } from "./state.js";
import type { Stats, Types } from "./pokeapi.js";

export async function commandInspect(state: State, ...args: string[]): Promise<void> {
  try {
    if (args.length === 0) throw new Error("Please provide pokemon name");

    const pname = args[0];
    const pokemon = state.pokedex[pname];
    if (!pokemon) throw new Error("you have not caucht that pokemon");

    console.log(`Name: ${pokemon.name}
Height: ${pokemon.height}
Weight: ${pokemon.weight} `);

    console.log("Stats:");
    pokemon.stats.forEach((stats: Stats): void => {
      const name = stats.stat.name;
      const statVal = stats.base_stat;
      console.log(`  -${name}: ${statVal}`);
    });

    console.log("Types:");
    pokemon.types.forEach((types: Types): void => {
      const name = types.type.name;
      console.log(`  -${name}`);
    });


  } catch (e) {
    throw new Error(`Error fetching locations: ${(e as Error).message}`);
  }
}
