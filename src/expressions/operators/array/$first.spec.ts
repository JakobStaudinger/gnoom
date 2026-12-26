import { expectTypeOf } from 'expect-type';
import { evaluate } from '../../../testing/evaluate';
import { InitialState } from '../../../types/aggregate-state';

describe('$first', () => {
  type Input = {
    array: number[];
    tuple: [string, boolean, number];
  };

  it('should return the first element of an array', () => {
    const result = evaluate<InitialState<Input>>()({ $first: '$array' });
    expectTypeOf(result).toEqualTypeOf<number>();
  });

  it('should work with tuple types', () => {
    const result = evaluate<InitialState<Input>>()({ $first: '$tuple' });
    expectTypeOf(result).toEqualTypeOf<string>();
  });

  it('should work with constants', () => {
    const result = evaluate<InitialState<Input>>()({
      $first: { $literal: [1, 2, 3] }
    });
    expectTypeOf(result).toEqualTypeOf<1>();
  });

  it('should not leak Const from array elements', () => {
    const result = evaluate()({ $first: [['a', 'b']] });
    expectTypeOf(result).toEqualTypeOf<'a'>();
  });
});
