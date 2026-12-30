/**
 * Matches an array containing exactly the given values, regardless of order.
 * The values must be distinct.
 */
export function inAnyOrder<T>(values: T[]): T[] {
  const containsAll = expect.arrayContaining(values) as {
    asymmetricMatch(actual: unknown): boolean;
  };

  const matcher = {
    $$typeof: Symbol.for('jest.asymmetricMatcher'),
    asymmetricMatch: (actual: unknown) =>
      Array.isArray(actual) &&
      actual.length === values.length &&
      containsAll.asymmetricMatch(actual),
    toString: () => 'InAnyOrder',
    toAsymmetricMatcher: () => `InAnyOrder ${JSON.stringify(values)}`
  };

  return matcher as unknown as T[];
}
