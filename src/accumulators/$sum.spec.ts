import { Test } from '../testing/test';

Test.new('$sum')
  .withSchema<{ number: number }>()
  .build(({ withData, test }) => {
    withData([
      { number: 1 },
      { number: 20 },
      { number: 30 },
      { number: 40 },
      { number: 10 }
    ]);

    test('should evaluate to the sum of all inputs')
      .accumulator({ $sum: '$number' })
      .assert<number>(101);

    test('should work with constants')
      .accumulator({ $sum: 1 })
      .assert<number>(5);
  });
