import { expectTypeOf } from 'expect-type';
import { evaluate } from '../../../testing/evaluate';

describe('$switch', () => {
  it('should not leak Const from scalar branches', () => {
    const result = evaluate()({
      $switch: { branches: [{ case: true, then: 'a' }], default: 'b' }
    });
    expectTypeOf(result).toEqualTypeOf<'a' | 'b'>();
  });

  it('should not leak Const from object branches', () => {
    const result = evaluate()({
      $switch: { branches: [{ case: true, then: { x: 1 } }], default: { x: 2 } }
    });
    expectTypeOf(result).toEqualTypeOf<{ x: 1 } | { x: 2 }>();
  });

  it('should preserve a null default', () => {
    const result = evaluate()({
      $switch: { branches: [{ case: true, then: 'a' }], default: null }
    });
    expectTypeOf(result).toEqualTypeOf<'a' | null>();
  });
});
