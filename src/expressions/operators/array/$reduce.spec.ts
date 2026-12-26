import { expectTypeOf } from 'expect-type';
import { evaluate } from '../../../testing/evaluate';
import { InitialState } from '../../../types/aggregate-state';

describe('$reduce', () => {
  type Input = { tags: string[] };

  it('should not leak Const from object results', () => {
    const result = evaluate<InitialState<Input>>()({
      $reduce: { input: '$tags', initialValue: 0, in: { x: 1 } }
    });
    expectTypeOf(result).toEqualTypeOf<{ x: 1 }>();
  });
});
