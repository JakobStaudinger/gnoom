import { expectTypeOf } from 'expect-type';
import { evaluate } from '../../../testing/evaluate';
import { InitialState } from '../../../types/aggregate-state';

describe('$map', () => {
  type Input = { tags: string[] };

  it('should not leak Const from scalar results', () => {
    const result = evaluate<InitialState<Input>>()({
      $map: { input: '$tags', in: 'z' }
    });
    expectTypeOf(result).toEqualTypeOf<'z'[]>();
  });

  it('should not leak Const from object results', () => {
    const result = evaluate<InitialState<Input>>()({
      $map: { input: '$tags', in: { x: 1 } }
    });
    expectTypeOf(result).toEqualTypeOf<{ x: 1 }[]>();
  });
});
