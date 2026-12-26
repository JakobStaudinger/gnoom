import { expectTypeOf } from 'expect-type';
import { evaluate } from '../../../testing/evaluate';

describe('$arrayToObject', () => {
  it('should preserve constant keys', () => {
    const result = evaluate()({ $arrayToObject: [[['a', 1]]] });
    // TODO: constant keys are lost, the result is inferred as {}
    // @ts-expect-error known bug, remove this once it is fixed
    expectTypeOf(result).toEqualTypeOf<{ a: 1 }>();
  });
});
