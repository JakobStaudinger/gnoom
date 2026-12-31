import { Test } from '../../../testing/test';

Test.new('$percentile')
  .withSchema<{ array: number[] }>([{ array: [1, 2, 10] }])
  .build(({ test }) => {
    test('should evaluate to a number when passing in a property')
      .expression({
        $percentile: { input: '$array', p: [0.25], method: 'approximate' }
      })
      .assert<number[]>([1]);

    test('should evaluate to a number when passing in a constant')
      .expression({
        $percentile: { input: [1, 2, 3], p: [0.6], method: 'approximate' }
      })
      .assert<number[]>([2]);
  });
