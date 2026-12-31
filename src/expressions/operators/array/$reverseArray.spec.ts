import { Test } from '../../../testing/test';

Test.new('$reverseArray').build(({ test }) => {
  test('should not leak Const from array elements')
    .expression({ $reverseArray: [['a', 'b']] })
    .assert<('a' | 'b')[]>();
});
