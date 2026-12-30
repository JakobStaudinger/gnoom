import { inAnyOrder } from '../testing/in-any-order';
import { Test } from '../testing/test';

Test.new('$maxN')
  .withSchema<{ number: number; string: string }>()
  .build(({ withData, test }) => {
    withData([
      { number: 1, string: 'hi' },
      { number: 30, string: 'hello' },
      { number: 10, string: 'apple' }
    ]);

    test('should return an array of input documents')
      .accumulator({ $maxN: { input: '$number', n: 2 } })
      .assert<number[]>(inAnyOrder([10, 30]));

    test('should work with constants')
      .accumulator({ $maxN: { input: 1, n: 3 } })
      .assert<number[]>([1, 1, 1]);

    test('should work with strings')
      .accumulator({ $maxN: { input: '$string', n: 2 } })
      .assert<string[]>(inAnyOrder(['hi', 'hello']));

    test('should be able to return less elements than the maximum')
      .accumulator({ $maxN: { input: 1, n: 10 } })
      .assert<number[]>([1, 1, 1]);
  });
