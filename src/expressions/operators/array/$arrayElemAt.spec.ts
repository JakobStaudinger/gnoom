import { expectTypeOf } from 'expect-type';
import { evaluate } from '../../../testing/evaluate';

describe('$arrayElemAt', () => {
  it('should not leak Const from scalar elements', () => {
    const result = evaluate()({ $arrayElemAt: [['a', 'b'], 0] });
    expectTypeOf(result).toEqualTypeOf<'a' | 'b'>();
  });

  it('should not leak Const from object elements', () => {
    const result = evaluate()({ $arrayElemAt: [[{ x: 1 }], 0] });
    expectTypeOf(result).toEqualTypeOf<{ x: 1 }>();
  });
});
