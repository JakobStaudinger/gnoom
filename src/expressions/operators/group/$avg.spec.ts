import { Test } from '../../../testing/test';

Test.new('$avg')
  .withSchema<{
    array: number[];
  }>([{ array: [1, 2, 6] }])
  .build(({ test }) => {
    test('should evaluate to a number when passing in a property')
      .expression({ $avg: '$array' })
      .assert<number>(3);

    test('should evaluate to a number when passing in a constant')
      .expression({ $avg: [1, 2, 3] })
      .assert<number>(2);
  });
