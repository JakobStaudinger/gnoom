import { expectTypeOf } from 'expect-type';
import { evaluate } from '../../../testing/evaluate';
import { InitialState } from '../../../types/aggregate-state';

describe('$divide', () => {
  interface Input {
    number: number;
    optional?: number;
    nullable: number | null;
    date: Date;
    nullableDate: Date | null;
  }

  it('should return a number', () => {
    const result = evaluate<InitialState<Input>>()({ $divide: ['$number', 2] });
    expectTypeOf(result).toEqualTypeOf<number>();
  });

  it('should include null if the first argument is nullable', () => {
    const result = evaluate<InitialState<Input>>()({
      $divide: ['$nullable', 2]
    });
    expectTypeOf(result).toEqualTypeOf<number | null>();
  });

  it('should include null if the second argument is optional', () => {
    const result = evaluate<InitialState<Input>>()({
      $divide: ['$number', '$optional']
    });
    expectTypeOf(result).toEqualTypeOf<number | null>();
  });

  it('should return only null if any argument is null', () => {
    const result = evaluate<InitialState<Input>>()({
      $divide: ['$nullable', null]
    });
    expectTypeOf(result).toEqualTypeOf<null>();
  });
});
