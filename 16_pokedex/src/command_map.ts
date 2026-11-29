import { State } from "./state.js";
import type { Results, ShallowLocations } from "./pokeapi.js";

export async function commandMap(state: State): Promise<void> {
  let locationList: Results[] = [];
  let data: ShallowLocations;

  if (!state.nextLocationsURL) {
    data = await state.pokeAPI.fetchLocations();
    locationList = data.results;
  } else {
    data = await state.pokeAPI.fetchLocations(state.nextLocationsURL);
    locationList = data.results;
  }

  state.nextLocationsURL = data.next;
  state.prevLocationsURL = data.previous;

  for (const loc of locationList) {
    console.log(loc.name);
  }

}

export async function commandMapB(state: State): Promise<void> {

  if (!state.prevLocationsURL) {
    console.log("you're on the first page");
    return;
  }

  const data: ShallowLocations = await state.pokeAPI.fetchLocations(state.prevLocationsURL);
  const locationList = data.results;
  state.nextLocationsURL = data.next;
  state.prevLocationsURL = data.previous;

  for (const loc of locationList) {
    console.log(loc.name);
  }

}
