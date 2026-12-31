import { Test } from '../../../testing/test';

Test.new('$median')
  .withSchema<{ array: number[] }>([{ array: [2, 3, 10] }])
  .build(({ test }) => {
    test('should evaluate to a number when passing in a property')
      .expression({ $median: { input: '$array', method: 'approximate' } })
      .assert<number>(3);

    test('should evaluate to a number when passing in a constant')
      .expression({ $median: { input: [1, 2, 3], method: 'approximate' } })
      .assert<number>(2);
  });
