import { inAnyOrder } from '../testing/in-any-order';
import { Test } from '../testing/test';

Test.new('$addToSet')
  .withSchema<{
    n: number;
    mixed: number | string;
    optional?: string;
    nullable: number | null;
  }>()
  .build(({ withData, test }) => {
    withData([
      { n: 10, mixed: 'foo', nullable: 1 },
      { n: 20, mixed: 'foo', nullable: 1 },
      { n: 20, mixed: 120, nullable: null },
      { n: 10, mixed: 'baz', optional: 'yes', nullable: 2 }
    ]);

    test('should return an array of the input type')
      .accumulator({ $addToSet: '$n' })
      .assert<number[]>(inAnyOrder([10, 20]));

    test('should work with mixed types')
      .accumulator({ $addToSet: '$mixed' })
      .assert<(number | string)[]>(inAnyOrder(['foo', 120, 'baz']));

    test('should ignore missing values')
      .accumulator({ $addToSet: '$optional' })
      .assert<(string | undefined)[]>(['yes']);

    test('should include null values')
      .accumulator({ $addToSet: '$nullable' })
      .assert<(number | null)[]>(inAnyOrder([null, 1, 2]));
  });
