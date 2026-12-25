// Small persistence port. Writes run in order, so the last value always wins.
export type Backend = {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
};

export function createStore<T>(
  backend: Backend,
  key: string,
  parse: (raw: string | null) => T,
) {
  let queue: Promise<unknown> = Promise.resolve();
  return {
    load: () => backend.getItem(key).then(parse, () => parse(null)),
    // Resolves to false instead of throwing: play continues without storage.
    save(value: T): Promise<boolean> {
      const write = queue.then(() =>
        backend.setItem(key, JSON.stringify(value)).then(
          () => true,
          () => false,
        ),
      );
      queue = write;
      return write;
    },
  };
}
