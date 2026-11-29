export type CacheEntry<T> = {
  createdAt: number;
  val: T;
};

export class Cache {
  #cache = new Map<string, CacheEntry<any>>();
  #reapIntervalId: NodeJS.Timeout | undefined = undefined;
  #interval: number;

  constructor(interval: number) {
    this.#interval = interval;

    this.#startReapLoop();
  }

  add<T>(key: string, val: T): void {

    const entry = {
      createdAt: Date.now(),
      val: val,
    }

    this.#cache.set(key, entry);
  }

  get<T>(key: string): T | undefined {
    const entry = this.#cache.get(key);

    if (entry !== undefined) {
      return entry.val as T;
    }

    return undefined;
  }

  #reap(): void {
    for (const [key, entry] of this.#cache) {
      if (Date.now() - this.#interval < entry.createdAt) continue;

      this.#cache.delete(key);
    }
  }

  #startReapLoop(): void {
    const id = setInterval(() => this.#reap(), this.#interval,);
    this.#reapIntervalId = id;
  }

  stopReapLoop(): void {
    clearInterval(this.#reapIntervalId);
    this.#reapIntervalId = undefined;
  }
}
