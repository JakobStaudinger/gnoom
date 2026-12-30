import { Test } from '../testing/test';

Test.new('$stdDevSamp')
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
      .accumulator({ $stdDevSamp: '$number' })
      .assert<number>(11.054410884348384);

    test('should work with constants')
      .accumulator({ $stdDevSamp: 1 })
      .assert<number>(0);
  });
