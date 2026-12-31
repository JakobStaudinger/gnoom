import { Test } from '../../../testing/test';

Test.new('$stdDevPop')
  .withSchema<{ array: number[] }>([{ array: [10, 20, 30] }])
  .build(({ test }) => {
    test('should evaluate to a number when passing in a property')
      .expression({ $stdDevPop: '$array' })
      .assert<number>(8.16496580927726);

    test('should evaluate to a number when passing in a constant')
      .expression({ $stdDevPop: [1, 2, 3] })
      .assert<number>(0.816496580927726);
  });
