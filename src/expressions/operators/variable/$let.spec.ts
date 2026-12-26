import { expectTypeOf } from 'expect-type';
import { evaluate } from '../../../testing/evaluate';

describe('$let', () => {
  it('should not leak Const from a scalar', () => {
    const result = evaluate()({ $let: { vars: { a: 1 }, in: 'q' } });
    expectTypeOf(result).toEqualTypeOf<'q'>();
  });

  it('should not leak Const from an object', () => {
    const result = evaluate()({ $let: { vars: { a: 1 }, in: { x: 1 } } });
    expectTypeOf(result).toEqualTypeOf<{ x: 1 }>();
  });
});
