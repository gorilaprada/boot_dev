import { State } from "./state.js";

export async function commandCatch(state: State, ...args: string[]): Promise<void> {
  try {
    if (args.length === 0) throw new Error("Please provide pokemon name");

    const pname = args[0];
    const pokemon = await state.pokeAPI.fetchPokemon(pname);

    console.log(`Throwing a Pokeball at ${pname}...`);

    const randomInt = Math.random();
    const k = 144;
    const catchChance = k / (pokemon.base_experience + k);

    if (catchChance < randomInt) {
      console.log(`${pname} escaped`);
      return;
    }

    console.log(`${pname} was caught`);
    console.log(`You can now inspect it with the inspect command!`);
    state.pokedex[pname] = pokemon;

  } catch (e) {
    throw new Error(`Error fetching locations: ${(e as Error).message}`);
  }
}
