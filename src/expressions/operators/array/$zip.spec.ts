import { expectTypeOf } from 'expect-type';
import { evaluate } from '../../../testing/evaluate';

describe('$zip', () => {
  it('should not leak Const from array elements', () => {
    const result = evaluate()({ $zip: { inputs: [['a'], ['b']] } });
    expectTypeOf(result).toEqualTypeOf<('a' | 'b')[]>();
  });
});
