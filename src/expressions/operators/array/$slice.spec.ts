import { Test } from '../../../testing/test';

Test.new('$slice').build(({ test }) => {
  test('should not leak Const from array elements')
    .expression({ $slice: [['a', 'b'], 1] })
    .assert<('a' | 'b')[]>();
});
