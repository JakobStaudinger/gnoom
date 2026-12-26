import { expectTypeOf } from 'expect-type';
import { evaluate } from '../../../testing/evaluate';

describe('$cond', () => {
  it('should not leak Const into the output', () => {
    const result = evaluate()({
      $cond: { if: true, then: { prop: 'foo' }, else: { prop: 'bar' } }
    });
    expectTypeOf(result).toEqualTypeOf<{ prop: 'foo' } | { prop: 'bar' }>();
  });

  it('should not leak Const into the output with positional syntax', () => {
    const result = evaluate()({
      $cond: [true, { prop: 'foo' }, { prop: 'bar' }]
    });
    expectTypeOf(result).toEqualTypeOf<{ prop: 'foo' } | { prop: 'bar' }>();
  });

  it('should not leak Const from scalar branches', () => {
    const result = evaluate()({ $cond: [true, 'a', 'b'] });
    expectTypeOf(result).toEqualTypeOf<'a' | 'b'>();
  });

  it('should not leak Const from nested objects', () => {
    const result = evaluate()({
      $cond: [true, { x: { y: 1 } }, { x: { y: 2 } }]
    });
    expectTypeOf(result).toEqualTypeOf<{ x: { y: 1 } } | { x: { y: 2 } }>();
  });

  it('should not leak Const from array branches', () => {
    const result = evaluate()({ $cond: [true, ['a'], ['b']] });
    expectTypeOf(result).toEqualTypeOf<['a'] | ['b']>();
  });

  it('should preserve null branches', () => {
    const result = evaluate()({ $cond: [true, 'a', null] });
    expectTypeOf(result).toEqualTypeOf<'a' | null>();
  });

  it('should preserve null nested in objects and arrays', () => {
    const result = evaluate()({ $cond: [true, { x: null }, [null]] });
    expectTypeOf(result).toEqualTypeOf<{ x: null } | [null]>();
  });
});
