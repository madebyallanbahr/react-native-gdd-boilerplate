// Engine-agnostic reference counting for heavy assets such as GLB models.
// A scene acquires on mount and releases on unmount; the last release disposes.
type Slot<V> = { count: number; value: Promise<V> };

export function createAssetCache<K, V>(
  load: (key: K) => Promise<V>,
  dispose: (value: V, key: K) => void,
) {
  const slots = new Map<K, Slot<V>>();
  const drop = (key: K, slot: Slot<V>) => {
    if (slots.get(key) !== slot) return;
    slots.delete(key);
    slot.value.then((value) => dispose(value, key)).catch(() => {});
  };
  return {
    acquire(key: K): Promise<V> {
      let slot = slots.get(key);
      if (!slot) {
        const created: Slot<V> = { count: 0, value: load(key) };
        // A failed load is forgotten so the next acquire can retry.
        created.value.catch(() => {
          if (slots.get(key) === created) slots.delete(key);
        });
        slots.set(key, created);
        slot = created;
      }
      slot.count += 1;
      return slot.value;
    },
    release(key: K) {
      const slot = slots.get(key);
      if (!slot) return;
      slot.count -= 1;
      if (slot.count <= 0) drop(key, slot);
    },
    clear() {
      for (const [key, slot] of [...slots]) drop(key, slot);
    },
    size: () => slots.size,
    count: (key: K) => slots.get(key)?.count ?? 0,
  };
}
