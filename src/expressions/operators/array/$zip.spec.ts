import { Test } from '../../../testing/test';

Test.new('$zip').build(({ test }) => {
  test('should not leak Const from array elements')
    .expression({ $zip: { inputs: [['a'], ['b']] } })
    .assert<('a' | 'b')[]>();
});
