import { expectTypeOf } from 'expect-type';
import { evaluate } from '../../../testing/evaluate';
import { InitialState } from '../../../types/aggregate-state';

describe('$round', () => {
  interface Input {
    number: number;
    optional?: number;
    nullable: number | null;
    date: Date;
    nullableDate: Date | null;
  }

  it('should return a number', () => {
    const result = evaluate<InitialState<Input>>()({ $round: '$number' });
    expectTypeOf(result).toEqualTypeOf<number>();
  });

  it('should return a number for a constant input', () => {
    const result = evaluate<InitialState<Input>>()({ $round: 2.5 });
    expectTypeOf(result).toEqualTypeOf<number>();
  });

  it('should include null for nullable input', () => {
    const result = evaluate<InitialState<Input>>()({ $round: '$nullable' });
    expectTypeOf(result).toEqualTypeOf<number | null>();
  });

  it('should include null for optional input', () => {
    const result = evaluate<InitialState<Input>>()({ $round: '$optional' });
    expectTypeOf(result).toEqualTypeOf<number | null>();
  });

  it('should return only null for null', () => {
    const result = evaluate<InitialState<Input>>()({ $round: null });
    expectTypeOf(result).toEqualTypeOf<null>();
  });

  it('should accept a second argument', () => {
    const result = evaluate<InitialState<Input>>()({ $round: ['$number', 5] });
    expectTypeOf(result).toEqualTypeOf<number>();
  });
});
