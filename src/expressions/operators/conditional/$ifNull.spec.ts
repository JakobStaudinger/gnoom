import { ObjectId } from 'mongodb';
import { Test } from '../../../testing/test';

Test.new('$ifNull')
  .withSchema<{
    number: number | null | undefined;
    string: string | null | undefined;
    boolean: boolean | null | undefined;
    alwaysThere: string;
    date: Date | null;
    objectId: ObjectId | null;
  }>()
  .build(({ test }) => {
    test('should evaluate to the union of all options')
      .expression({ $ifNull: ['$number', '$string', '$boolean'] })
      .assert<number | string | boolean | null | undefined>();

    test('should determine nullability only based on the last argument')
      .expression({
        $ifNull: ['$number', '$string', '$boolean', '$alwaysThere']
      })
      .assert<number | string | boolean>();

    test('should be nullable if the last argument is a null constant')
      .expression({ $ifNull: ['$number', null] })
      .assert<number | null>();

    test('should not leak Const from object fallbacks')
      .expression({ $ifNull: ['$string', { x: 1 }] })
      .assert<string | { x: 1 }>();

    test('should not leak Const from array fallbacks')
      .expression({ $ifNull: ['$string', ['a']] })
      .assert<string | ['a']>();

    test('should not leak Const from nested operators')
      .expression({ $ifNull: ['$number', { $cond: [true, 'a', 'b'] }] })
      .assert<number | 'a' | 'b'>();

    test('should not expand Date fallbacks')
      .expression({ $ifNull: ['$date', new Date()] })
      .assert<Date>();

    test('should not expand ObjectId fallbacks')
      .expression({ $ifNull: ['$objectId', new ObjectId()] })
      .assert<ObjectId>();
  });
