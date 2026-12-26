import { expectTypeOf } from 'expect-type';
import { evaluate } from '../../../testing/evaluate';

describe('$slice', () => {
  it('should not leak Const from array elements', () => {
    const result = evaluate()({ $slice: [['a', 'b'], 1] });
    expectTypeOf(result).toEqualTypeOf<('a' | 'b')[]>();
  });
});
