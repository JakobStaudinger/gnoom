import { expectTypeOf } from 'expect-type';
import { evaluate } from '../../../testing/evaluate';
import { InitialState } from '../../../types/aggregate-state';

describe('$add', () => {
  interface Input {
    number: number;
    optional?: number;
    nullable: number | null;
    date: Date;
    nullableDate: Date | null;
    whatever: Date | number;
  }

  it('should return a number', () => {
    const result = evaluate<InitialState<Input>>()({ $add: ['$number', 2, 3] });
    expectTypeOf(result).toEqualTypeOf<number>();
  });

  it('should return a date', () => {
    const result = evaluate<InitialState<Input>>()({ $add: ['$date', 2] });
    expectTypeOf(result).toEqualTypeOf<Date>();
  });

  it('should include null for nullable numbers', () => {
    const result = evaluate<InitialState<Input>>()({ $add: ['$nullable', 2] });
    expectTypeOf(result).toEqualTypeOf<number | null>();
  });

  it('should include null for nullable dates', () => {
    const result = evaluate<InitialState<Input>>()({
      $add: ['$nullableDate', 2]
    });
    expectTypeOf(result).toEqualTypeOf<Date | null>();
  });

  it('should include null if a later argument is optional', () => {
    const result = evaluate<InitialState<Input>>()({
      $add: ['$date', 2, '$optional']
    });
    expectTypeOf(result).toEqualTypeOf<Date | null>();
  });

  it('should return only null if any argument is null', () => {
    const result = evaluate<InitialState<Input>>()({ $add: ['$date', null] });
    expectTypeOf(result).toEqualTypeOf<null>();
  });

  it('should return only null if the first argument is null', () => {
    const result = evaluate<InitialState<Input>>()({ $add: [null, 2] });
    expectTypeOf(result).toEqualTypeOf<null>();
  });

  it('should return Date | number if the first argument can be either', () => {
    const result = evaluate<InitialState<Input>>()({ $add: ['$whatever', 2] });
    expectTypeOf(result).toEqualTypeOf<Date | number>();
  });
});
