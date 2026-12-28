import { expectTypeOf } from 'expect-type';
import { evaluate } from '../../../testing/evaluate';

describe('$arrayToObject', () => {
  it('should return the correct object shape', () => {
    const result = evaluate()({
      $arrayToObject: [
        [
          ['a', 1],
          ['b', 2]
        ]
      ]
    });
    expectTypeOf(result).toEqualTypeOf<{ a: 1 } & { b: 2 }>();
  });
});
