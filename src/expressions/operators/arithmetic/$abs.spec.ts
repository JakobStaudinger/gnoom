import { expectTypeOf } from 'expect-type';
import { evaluate } from '../../../testing/evaluate';
import { InitialState } from '../../../types/aggregate-state';

describe('$abs', () => {
  interface Input {
    number: number;
    optional?: number;
    nullable: number | null;
    maybe?: number | null | undefined;
  }

  it('should return a number', () => {
    const result = evaluate<InitialState<Input>>()({ $abs: '$number' });
    expectTypeOf(result).toEqualTypeOf<number>();
  });

  it('should return a number for a constant input', () => {
    const result = evaluate<InitialState<Input>>()({ $abs: -42 });
    expectTypeOf(result).toEqualTypeOf<number>();
  });

  it('should include null in the output for nullable input', () => {
    const result = evaluate<InitialState<Input>>()({ $abs: '$nullable' });
    expectTypeOf(result).toEqualTypeOf<number | null>();
  });

  it('should return only null if the input can only ever be null', () => {
    const result = evaluate<InitialState<Input>>()({ $abs: null });
    expectTypeOf(result).toEqualTypeOf<null>();
  });

  it('should never return undefined', () => {
    const result = evaluate<InitialState<Input>>()({ $abs: '$optional' });
    expectTypeOf(result).toEqualTypeOf<number | null>();
  });

  it('should return only null if the input can only ever be undefined', () => {
    const result = evaluate<InitialState<Input>>()({ $abs: undefined });
    expectTypeOf(result).toEqualTypeOf<null>();
  });
});
