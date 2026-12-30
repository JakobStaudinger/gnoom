import { Test } from '../testing/test';

Test.new('$stdDevPop')
  .withSchema<{ number: number }>()
  .build(({ withData, test }) => {
    withData([
      { number: 1 },
      { number: 20 },
      { number: 30 },
      { number: 20 },
      { number: 10 }
    ]);

    test('should work with properties')
      .accumulator({ $stdDevPop: '$number' })
      .assert<number>(9.88736567544662);

    test('should work with constants')
      .accumulator({ $stdDevPop: 1 })
      .assert<number>(0);
  });
