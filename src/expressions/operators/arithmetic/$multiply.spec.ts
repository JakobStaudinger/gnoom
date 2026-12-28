import { expectTypeOf } from 'expect-type';
import { evaluate } from '../../../testing/evaluate';
import { InitialState } from '../../../types/aggregate-state';

describe('$multiply', () => {
  interface Input {
    number: number;
    optional?: number;
    nullable: number | null;
    date: Date;
    nullableDate: Date | null;
  }

  it('should return a number', () => {
    const result = evaluate<InitialState<Input>>()({
      $multiply: ['$number', 2]
    });
    expectTypeOf(result).toEqualTypeOf<number>();
  });

  it('should include null if the first argument is nullable', () => {
    const result = evaluate<InitialState<Input>>()({
      $multiply: ['$nullable', 2]
    });
    expectTypeOf(result).toEqualTypeOf<number | null>();
  });

  it('should include null if the second argument is optional', () => {
    const result = evaluate<InitialState<Input>>()({
      $multiply: ['$number', '$optional']
    });
    expectTypeOf(result).toEqualTypeOf<number | null>();
  });

  it('should return only null if any argument is null', () => {
    const result = evaluate<InitialState<Input>>()({
      $multiply: ['$nullable', null]
    });
    expectTypeOf(result).toEqualTypeOf<null>();
  });

  it('should include null if a later argument is nullable', () => {
    const result = evaluate<InitialState<Input>>()({
      $multiply: ['$number', 2, '$nullable']
    });
    expectTypeOf(result).toEqualTypeOf<number | null>();
  });

  it('should return only null if a later argument is null', () => {
    const result = evaluate<InitialState<Input>>()({
      $multiply: ['$number', 2, null]
    });
    expectTypeOf(result).toEqualTypeOf<null>();
  });
});
