import { expectTypeOf } from 'expect-type';
import { evaluate } from '../../../testing/evaluate';
import { InitialState } from '../../../types/aggregate-state';

describe('$subtract', () => {
  interface Input {
    number: number;
    optional?: number;
    nullable: number | null;
    date: Date;
    nullableDate: Date | null;
    whatever: Date | number;
  }

  it('should return a number', () => {
    const result = evaluate<InitialState<Input>>()({
      $subtract: ['$number', 2]
    });
    expectTypeOf(result).toEqualTypeOf<number>();
  });

  it('should return a date when subtracting a number from a date', () => {
    const result = evaluate<InitialState<Input>>()({ $subtract: ['$date', 2] });
    expectTypeOf(result).toEqualTypeOf<Date>();
  });

  it('should return a number when subtracting dates', () => {
    const result = evaluate<InitialState<Input>>()({
      $subtract: ['$date', '$date']
    });
    expectTypeOf(result).toEqualTypeOf<number>();
  });

  it('should include null for nullable numbers', () => {
    const result = evaluate<InitialState<Input>>()({
      $subtract: ['$number', '$optional']
    });
    expectTypeOf(result).toEqualTypeOf<number | null>();
  });

  it('should include null for a nullable date minus a number', () => {
    const result = evaluate<InitialState<Input>>()({
      $subtract: ['$nullableDate', 2]
    });
    expectTypeOf(result).toEqualTypeOf<Date | null>();
  });

  it('should include null when subtracting nullable dates', () => {
    const result = evaluate<InitialState<Input>>()({
      $subtract: ['$date', '$nullableDate']
    });
    expectTypeOf(result).toEqualTypeOf<number | null>();
  });

  it('should return only null if any argument is null', () => {
    const result = evaluate<InitialState<Input>>()({
      $subtract: ['$date', null]
    });
    expectTypeOf(result).toEqualTypeOf<null>();
  });

  it('should return only null if the first argument is null', () => {
    const result = evaluate<InitialState<Input>>()({
      $subtract: [null, '$date']
    });
    expectTypeOf(result).toEqualTypeOf<null>();
  });

  it('should return Date | number for a mixed input type', () => {
    const result = evaluate<InitialState<Input>>()({
      $subtract: ['$whatever', 2]
    });
    expectTypeOf(result).toEqualTypeOf<Date | number>();
  });
});
