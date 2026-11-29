import { State } from "./state.js";

export async function commandPokedex(state: State): Promise<void> {
  try {
    const pokemonList = Object.keys(state.pokedex);
    if (!pokemonList) throw new Error("you have not caught any pokemons");

    console.log("Your Pokedex:");
    pokemonList.forEach((pokemonName: string): void => {
      console.log(`  - ${pokemonName}`);
    });

  } catch (e) {
    throw new Error(`Error fetching locations: ${(e as Error).message}`);
  }
}
