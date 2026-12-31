import { Test } from '../../../testing/test';

Test.new('$stdDevSamp')
  .withSchema<{ array: number[] }>([{ array: [10, 20, 30] }])
  .build(({ test }) => {
    test('should evaluate to a number when passing in a property')
      .expression({ $stdDevSamp: '$array' })
      .assert<number>(10);

    test('should evaluate to a number when passing in a constant')
      .expression({ $stdDevSamp: [1, 2, 3] })
      .assert<number>(1);
  });
