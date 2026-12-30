import { Test } from '../testing/test';

Test.new('$max')
  .withSchema<{ number: number; string: string }>()
  .build(({ withData, test }) => {
    withData([
      { number: 1, string: 'hi' },
      { number: 30, string: 'hello' },
      { number: 10, string: 'apple' }
    ]);

    test('should evaluate to a number')
      .accumulator({ $max: '$number' })
      .assert<number>(30);

    test('should work with constants')
      .accumulator({ $max: 1 })
      .assert<number>(1);

    test('should work with strings')
      .accumulator({ $max: '$string' })
      .assert<string>('hi');
  });
