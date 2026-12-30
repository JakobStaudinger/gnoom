import { inAnyOrder } from '../testing/in-any-order';
import { Test } from '../testing/test';

Test.new('$minN')
  .withSchema<{ number: number; string: string }>()
  .build(({ withData, test }) => {
    withData([
      { number: 1, string: 'hi' },
      { number: 30, string: 'hello' },
      { number: 10, string: 'apple' }
    ]);

    test('should return an array of input documents')
      .accumulator({ $minN: { input: '$number', n: 2 } })
      .assert<number[]>(inAnyOrder([1, 10]));

    test('should work with constants')
      .accumulator({ $minN: { input: 1, n: 3 } })
      .assert<number[]>([1, 1, 1]);

    test('should work with strings')
      .accumulator({ $minN: { input: '$string', n: 2 } })
      .assert<string[]>(inAnyOrder(['apple', 'hello']));

    test('should be able to return less elements than the maximum')
      .accumulator({ $minN: { input: 1, n: 10 } })
      .assert<number[]>([1, 1, 1]);
  });
