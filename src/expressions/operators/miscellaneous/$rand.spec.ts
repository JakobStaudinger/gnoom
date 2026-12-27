import { expectTypeOf } from 'expect-type';
import { evaluate } from '../../../testing/evaluate';
import { GnoomError } from '../../../types/error';

describe('$rand', () => {
  it('should take no arguments', () => {
    const result = evaluate()({ n: { $rand: {} } });
    expectTypeOf(result).toEqualTypeOf<{ n: number }>();
  });

  it('should not accept [] as its argument', () => {
    const result = evaluate()({ n: { $rand: [] } });
    expectTypeOf(result).toEqualTypeOf<{
      n: GnoomError<{
        message: 'Invalid arguments passed to operator "$rand"';
        name: '$rand';
        signature: () => number;
        arguments: unknown;
      }>;
    }>();
  });
});
