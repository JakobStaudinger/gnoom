import { expectTypeOf } from 'expect-type';
import { evaluate } from '../../../testing/evaluate';
import { InitialState } from '../../../types/aggregate-state';

describe('$trunc', () => {
  interface Input {
    number: number;
    optional?: number;
    nullable: number | null;
    date: Date;
    nullableDate: Date | null;
  }

  it('should return a number', () => {
    const result = evaluate<InitialState<Input>>()({ $trunc: ['$number', 2] });
    expectTypeOf(result).toEqualTypeOf<number>();
  });

  it('should include null if the first argument is nullable', () => {
    const result = evaluate<InitialState<Input>>()({
      $trunc: ['$nullable', 2]
    });
    expectTypeOf(result).toEqualTypeOf<number | null>();
  });

  it('should include null if the second argument is optional', () => {
    const result = evaluate<InitialState<Input>>()({
      $trunc: ['$number', '$optional']
    });
    expectTypeOf(result).toEqualTypeOf<number | null>();
  });

  it('should return only null if any argument is null', () => {
    const result = evaluate<InitialState<Input>>()({
      $trunc: ['$nullable', null]
    });
    expectTypeOf(result).toEqualTypeOf<null>();
  });

  it('should not require the second argument', () => {
    const result = evaluate<InitialState<Input>>()({ $trunc: ['$number'] });
    expectTypeOf(result).toEqualTypeOf<number>();
  });

  it('should include null for nullable input without a second argument', () => {
    const result = evaluate<InitialState<Input>>()({ $trunc: ['$nullable'] });
    expectTypeOf(result).toEqualTypeOf<number | null>();
  });

  it('should accept a single argument without an array', () => {
    const result = evaluate<InitialState<Input>>()({ $trunc: '$nullable' });
    expectTypeOf(result).toEqualTypeOf<number | null>();
  });
});
