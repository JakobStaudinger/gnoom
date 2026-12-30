import { Test } from '../testing/test';

Test.new('$min')
  .withSchema<{ number: number; string: string }>()
  .build(({ withData, test }) => {
    withData([
      { number: 1, string: 'hi' },
      { number: 30, string: 'hello' },
      { number: 10, string: 'apple' }
    ]);

    test('should evaluate to a number')
      .accumulator({ $min: '$number' })
      .assert<number>(1);

    test('should work with constants')
      .accumulator({ $min: 1 })
      .assert<number>(1);

    test('should work with strings')
      .accumulator({ $min: '$string' })
      .assert<string>('apple');
  });
