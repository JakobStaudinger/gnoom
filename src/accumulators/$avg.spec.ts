import { Test } from '../testing/test';

Test.new('$avg')
  .withSchema<{ number: number }>()
  .build(({ withData, test }) => {
    withData([
      { number: 40 },
      { number: 41 },
      { number: 42 },
      { number: 43 },
      { number: 44 }
    ]);

    test('should evaluate to the average of the input documents')
      .accumulator({ $avg: '$number' })
      .assert<number>(42);

    test('should work with constant input')
      .accumulator({ $avg: 1 })
      .assert<number>(1);
  });
