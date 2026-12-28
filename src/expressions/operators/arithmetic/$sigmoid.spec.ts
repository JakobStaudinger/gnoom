import { expectTypeOf } from 'expect-type';
import { evaluate } from '../../../testing/evaluate';
import { InitialState } from '../../../types/aggregate-state';

describe('$sigmoid', () => {
  interface Input {
    number: number;
    optional?: number;
    nullable: number | null;
    date: Date;
    nullableDate: Date | null;
  }

  it('should return a number', () => {
    const result = evaluate<InitialState<Input>>()({
      $sigmoid: { input: '$number' }
    });
    expectTypeOf(result).toEqualTypeOf<number>();
  });

  it('should include null for nullable input', () => {
    const result = evaluate<InitialState<Input>>()({
      $sigmoid: { input: '$nullable' }
    });
    expectTypeOf(result).toEqualTypeOf<number | null>();
  });

  it('should include null for optional input', () => {
    const result = evaluate<InitialState<Input>>()({
      $sigmoid: { input: '$optional' }
    });
    expectTypeOf(result).toEqualTypeOf<number | null>();
  });

  it('should return only null for null', () => {
    const result = evaluate<InitialState<Input>>()({
      $sigmoid: { input: null }
    });
    expectTypeOf(result).toEqualTypeOf<null>();
  });

  it('should replace null with onNull', () => {
    const result = evaluate<InitialState<Input>>()({
      $sigmoid: { input: '$nullable', onNull: '$date' }
    });
    expectTypeOf(result).toEqualTypeOf<number | Date>();
  });

  it('should return only onNull for null', () => {
    const result = evaluate<InitialState<Input>>()({
      $sigmoid: { input: null, onNull: '$date' }
    });
    expectTypeOf(result).toEqualTypeOf<Date>();
  });

  it('should ignore onNull if the input is never null', () => {
    const result = evaluate<InitialState<Input>>()({
      $sigmoid: { input: '$number', onNull: '$date' }
    });
    expectTypeOf(result).toEqualTypeOf<number>();
  });
});
