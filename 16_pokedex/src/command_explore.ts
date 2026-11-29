import { State } from "./state.js";

export async function commandExplore(state: State, ...args: string[]): Promise<void> {
  try {
    if (args.length === 0) throw new Error("Please provide a location");

    const area = args[0];
    const pokemonList = await state.pokeAPI.fetchLocation(area);

    console.log(`Exploring ${area}...`);
    console.log("Found Pokemon:")
    pokemonList.forEach(
      (pokemon: string): void => console.log(` - ${pokemon}`)
    );

  } catch (e) {
    throw new Error(`Error fetching locations: ${(e as Error).message}`);
  }
}
