import { Test } from '../../../testing/test';

Test.new('$last')
  .withSchema<{
    array: number[];
    tuple: [string, number, boolean];
  }>([{ array: [1, 2, 3], tuple: ['hi', 1, true] }])
  .build(({ test }) => {
    test('should return the last element of an array')
      .expression({ $last: '$array' })
      .assert<number>(3);

    test('should work with tuple types')
      .expression({ $last: '$tuple' })
      .assert<boolean>(true);

    test('should work with constants')
      .expression({ $last: { $literal: [1, 2, true] } })
      .assert<true>(true);

    test('should work with an argument list')
      .expression({ $last: [[1, 2, 3]] })
      .assert<3>(3);

    test('should work with nested arrays')
      .expression({ $last: { $literal: [[1, 2, 3]] } })
      .assert<[1, 2, 3]>([1, 2, 3]);
  });
