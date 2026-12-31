import { Test } from '../../../testing/test';

Test.new('$cond').build(({ test }) => {
  test('should not leak Const into the output')
    .expression({
      $cond: { if: true, then: { prop: 'foo' }, else: { prop: 'bar' } }
    })
    .assert<{ prop: 'foo' } | { prop: 'bar' }>();

  test('should not leak Const into the output with positional syntax')
    .expression({ $cond: [true, { prop: 'foo' }, { prop: 'bar' }] })
    .assert<{ prop: 'foo' } | { prop: 'bar' }>();

  test('should not leak Const from scalar branches')
    .expression({ $cond: [true, 'a', 'b'] })
    .assert<'a' | 'b'>();

  test('should not leak Const from nested objects')
    .expression({ $cond: [true, { x: { y: 1 } }, { x: { y: 2 } }] })
    .assert<{ x: { y: 1 } } | { x: { y: 2 } }>();

  test('should not leak Const from array branches')
    .expression({ $cond: [true, ['a'], ['b']] })
    .assert<['a'] | ['b']>();

  test('should preserve null branches')
    .expression({ $cond: [true, 'a', null] })
    .assert<'a' | null>();

  test('should preserve null nested in objects and arrays')
    .expression({ $cond: [true, { x: null }, [null]] })
    .assert<{ x: null } | [null]>();
});
