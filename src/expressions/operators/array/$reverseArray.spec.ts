import { expectTypeOf } from 'expect-type';
import { evaluate } from '../../../testing/evaluate';

describe('$reverseArray', () => {
  it('should not leak Const from array elements', () => {
    const result = evaluate()({ $reverseArray: [['a', 'b']] });
    expectTypeOf(result).toEqualTypeOf<('a' | 'b')[]>();
  });
});
