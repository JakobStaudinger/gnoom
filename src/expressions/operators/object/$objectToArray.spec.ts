import { expectTypeOf } from 'expect-type';
import { evaluate } from '../../../testing/evaluate';

describe('$objectToArray', () => {
  it('should not expose the Const marker as a key', () => {
    const result = evaluate()({ $objectToArray: { a: 1 } });
    expectTypeOf(result).toEqualTypeOf<['a', 1]>();
  });
});
