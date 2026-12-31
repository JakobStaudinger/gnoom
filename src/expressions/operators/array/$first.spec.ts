import { Test } from '../../../testing/test';

Test.new('$first')
  .withSchema<{
    array: number[];
    tuple: [string, boolean, number];
  }>([{ array: [1, 2, 3], tuple: ['hi', true, 1] }])
  .build(({ test }) => {
    test('should return the first element of an array')
      .expression({ $first: '$array' })
      .assert<number>(1);

    test('should work with tuple types')
      .expression({ $first: '$tuple' })
      .assert<string>('hi');

    test('should work with constants')
      .expression({ $first: { $literal: [1, 2, 3] } })
      .assert<1>();

    test('should not leak Const from array elements')
      .expression({ $first: [['a', 'b']] })
      .assert<'a'>();
  });
