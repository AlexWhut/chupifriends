export function randomInt(maxExclusive: number): number {
  if (!Number.isInteger(maxExclusive) || maxExclusive <= 0) {
    throw new Error('randomInt requires a positive integer maxExclusive');
  }

  const cryptoObject = globalThis.crypto;
  if (cryptoObject?.getRandomValues) {
    const range = 0x100000000;
    const limit = range - (range % maxExclusive);
    const buffer = new Uint32Array(1);

    do {
      cryptoObject.getRandomValues(buffer);
    } while (buffer[0] >= limit);

    return buffer[0] % maxExclusive;
  }

  return Math.floor(Math.random() * maxExclusive);
}

export function randomBool(): boolean {
  return randomInt(2) === 0;
}

export function randomArrayItem<T>(items: readonly T[]): T {
  if (items.length === 0) {
    throw new Error('randomArrayItem requires a non-empty array');
  }

  return items[randomInt(items.length)];
}
