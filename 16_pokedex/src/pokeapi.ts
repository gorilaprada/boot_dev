import { Cache } from "./pokecache.js";

export class PokeAPI {
  private static readonly baseURL = "https://pokeapi.co/api/v2";
  private cache: Cache;

  constructor(interval: number) {
    this.cache = new Cache(interval);
  }

  closeCache(): void {
    this.cache.stopReapLoop();
  }

  async fetchLocations(pageURL?: string): Promise<ShallowLocations> {
    let url: string = "";
    if (!pageURL) {
      url = `${PokeAPI.baseURL}/location-area/`;
    } else {
      url = pageURL;
    }

    const cachedData = this.cache.get<ShallowLocations>(url);
    if (cachedData) {
      return cachedData;
    }


    try {
      const res = await fetch(url);
      if (!res.ok) {
        throw new Error(`${res.status} ${res.statusText}`);
      }

      const locations = await res.json();
      this.cache.add(url, locations);

      return locations;

    } catch (e) {
      throw new Error(`Error fetching locations: ${(e as Error).message}`);
    }
  }

  async fetchLocation(locationName: string | number): Promise<string[]> {
    const url = `${PokeAPI.baseURL}/location-area/${locationName}`;

    const cachedData = this.cache.get<string[]>(url);
    if (cachedData) {
      return cachedData;
    }

    try {
      const res = await fetch(url);
      if (!res.ok) {
        throw new Error(`${res.status} ${res.statusText}`);
      }
      const { pokemon_encounters } = await res.json();

      const pokemonList = pokemon_encounters.map((encounter: Encounter): string => {
        return encounter.pokemon.name;
      })

      this.cache.add(url, pokemonList);

      return pokemonList;

    } catch (e) {
      throw new Error(`Error fetching locations: ${(e as Error).message}`);
    }
  }

  async fetchPokemon(pname: string): Promise<Pokemon> {
    const url = `${PokeAPI.baseURL}/pokemon/${pname}`;

    try {
      const res = await fetch(url);
      if (!res.ok) {
        throw new Error(`${res.status} ${res.statusText}`);
      }

      const pokemon = await res.json();

      return pokemon;

    } catch (e) {
      throw new Error(`Error fetching pokemon: ${(e as Error).message}`)
    }
  }

}


export type ShallowLocations = {
  count: number;
  next: string | null;
  previous: string | null;
  results: Results[];
}

export type Results = {
  name: string;
  url: string;
}

export type Location = {
  id: number;
  name: string;
}

export type Encounter = {
  pokemon: {
    name: string,
    url: string,
  };
  version_details?: string[];
}

export type Pokemon = {
  name: string;
  base_experience: number;
  height: number;
  weight: number;
  stats: Stats[];
  types: Types[];
}

export type Stats = {
  base_stat: number;
  stat: {
    name: string;
  };
}

export type Types = {
  type: {
    name: string;
  };
}
