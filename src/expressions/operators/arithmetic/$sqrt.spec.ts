import { expectTypeOf } from 'expect-type';
import { evaluate } from '../../../testing/evaluate';
import { InitialState } from '../../../types/aggregate-state';

describe('$sqrt', () => {
  interface Input {
    number: number;
    optional?: number;
    nullable: number | null;
    date: Date;
    nullableDate: Date | null;
  }

  it('should return a number', () => {
    const result = evaluate<InitialState<Input>>()({ $sqrt: '$number' });
    expectTypeOf(result).toEqualTypeOf<number>();
  });

  it('should return a number for a constant input', () => {
    const result = evaluate<InitialState<Input>>()({ $sqrt: 2.5 });
    expectTypeOf(result).toEqualTypeOf<number>();
  });

  it('should include null for nullable input', () => {
    const result = evaluate<InitialState<Input>>()({ $sqrt: '$nullable' });
    expectTypeOf(result).toEqualTypeOf<number | null>();
  });

  it('should include null for optional input', () => {
    const result = evaluate<InitialState<Input>>()({ $sqrt: '$optional' });
    expectTypeOf(result).toEqualTypeOf<number | null>();
  });

  it('should return only null for null', () => {
    const result = evaluate<InitialState<Input>>()({ $sqrt: null });
    expectTypeOf(result).toEqualTypeOf<null>();
  });
});
