import { Test } from '../../../testing/test';

Test.new('$arrayElemAt').build(({ test }) => {
  test('should not leak Const from scalar elements')
    .expression({ $arrayElemAt: [['a', 'b'], 0] })
    .assert<'a' | 'b'>();

  test('should not leak Const from object elements')
    .expression({ $arrayElemAt: [[{ x: 1 }], 0] })
    .assert<{ x: 1 }>();
});
