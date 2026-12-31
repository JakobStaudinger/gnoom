import { Test } from '../../../testing/test';

Test.new('$switch').build(({ test }) => {
  test('should not leak Const from scalar branches')
    .expression({
      $switch: { branches: [{ case: true, then: 'a' }], default: 'b' }
    })
    .assert<'a' | 'b'>();

  test('should not leak Const from object branches')
    .expression({
      $switch: { branches: [{ case: true, then: { x: 1 } }], default: { x: 2 } }
    })
    .assert<{ x: 1 } | { x: 2 }>();

  test('should preserve a null default')
    .expression({
      $switch: { branches: [{ case: true, then: 'a' }], default: null }
    })
    .assert<'a' | null>();
});
