import { Test } from '../../../testing/test';

Test.new('$concatArrays')
  .withSchema<{ numbers: number[] }>()
  .build(({ test }) => {
    test('should not leak Const from array elements')
      .expression({ $concatArrays: ['$numbers', ['a']] })
      .assert<(number | 'a')[]>();
  });
