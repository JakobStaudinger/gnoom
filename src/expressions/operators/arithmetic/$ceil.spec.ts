import { expectTypeOf } from 'expect-type';
import { evaluate } from '../../../testing/evaluate';
import { InitialState } from '../../../types/aggregate-state';

describe('$ceil', () => {
  interface Input {
    number: number;
    optional?: number;
    nullable: number | null;
    date: Date;
    nullableDate: Date | null;
  }

  it('should return a number', () => {
    const result = evaluate<InitialState<Input>>()({ $ceil: '$number' });
    expectTypeOf(result).toEqualTypeOf<number>();
  });

  it('should return a number for a constant input', () => {
    const result = evaluate<InitialState<Input>>()({ $ceil: 2.5 });
    expectTypeOf(result).toEqualTypeOf<number>();
  });

  it('should include null for nullable input', () => {
    const result = evaluate<InitialState<Input>>()({ $ceil: '$nullable' });
    expectTypeOf(result).toEqualTypeOf<number | null>();
  });

  it('should include null for optional input', () => {
    const result = evaluate<InitialState<Input>>()({ $ceil: '$optional' });
    expectTypeOf(result).toEqualTypeOf<number | null>();
  });

  it('should return only null for null', () => {
    const result = evaluate<InitialState<Input>>()({ $ceil: null });
    expectTypeOf(result).toEqualTypeOf<null>();
  });
});
