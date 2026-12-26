import { expectTypeOf } from 'expect-type';
import { evaluate } from '../../../testing/evaluate';
import { InitialState } from '../../../types/aggregate-state';

describe('$concatArrays', () => {
  type Input = { numbers: number[] };

  it('should not leak Const from array elements', () => {
    const result = evaluate<InitialState<Input>>()({
      $concatArrays: ['$numbers', ['a']]
    });
    expectTypeOf(result).toEqualTypeOf<(number | 'a')[]>();
  });
});
