import { expectTypeOf } from 'expect-type';
import { ObjectId } from 'mongodb';
import { evaluate } from '../../../testing/evaluate';
import { InitialState } from '../../../types/aggregate-state';

describe('$ifNull', () => {
  interface Input {
    number: number | null | undefined;
    string: string | null | undefined;
    boolean: boolean | null | undefined;
    alwaysThere: string;
    date: Date | null;
    objectId: ObjectId | null;
  }

  it('should evaluate to the union of all options', () => {
    const result = evaluate<InitialState<Input>>()({
      $ifNull: ['$number', '$string', '$boolean']
    });
    expectTypeOf(result).toEqualTypeOf<
      number | string | boolean | null | undefined
    >();
  });

  it('should determine nullability only based on the last argument', () => {
    const result = evaluate<InitialState<Input>>()({
      $ifNull: ['$number', '$string', '$boolean', '$alwaysThere']
    });
    expectTypeOf(result).toEqualTypeOf<number | string | boolean>();
  });

  it('should be nullable if the last argument is a null constant', () => {
    const result = evaluate<InitialState<Input>>()({
      $ifNull: ['$number', null]
    });
    expectTypeOf(result).toEqualTypeOf<number | null>();
  });

  it('should not leak Const from object fallbacks', () => {
    const result = evaluate<InitialState<Input>>()({
      $ifNull: ['$string', { x: 1 }]
    });
    expectTypeOf(result).toEqualTypeOf<string | { x: 1 }>();
  });

  it('should not leak Const from array fallbacks', () => {
    const result = evaluate<InitialState<Input>>()({
      $ifNull: ['$string', ['a']]
    });
    expectTypeOf(result).toEqualTypeOf<string | ['a']>();
  });

  it('should not leak Const from nested operators', () => {
    const result = evaluate<InitialState<Input>>()({
      $ifNull: ['$number', { $cond: [true, 'a', 'b'] }]
    });
    expectTypeOf(result).toEqualTypeOf<number | 'a' | 'b'>();
  });

  it('should not expand Date fallbacks', () => {
    const result = evaluate<InitialState<Input>>()({
      $ifNull: ['$date', new Date()]
    });
    expectTypeOf(result).toEqualTypeOf<Date>();
  });

  it('should not expand ObjectId fallbacks', () => {
    const result = evaluate<InitialState<Input>>()({
      $ifNull: ['$objectId', new ObjectId()]
    });
    expectTypeOf(result).toEqualTypeOf<ObjectId>();
  });
});
