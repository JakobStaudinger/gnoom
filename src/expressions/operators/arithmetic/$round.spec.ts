import { Test } from '../../../testing/test';

Test.new('$round')
  .withSchema<{
    number: number;
    optional?: number;
    nullable: number | null;
  }>([{ number: 1.2345678, nullable: null }])
  .build(({ test }) => {
    test('should return a number')
      .expression({ $round: '$number' })
      .assert<number>(1);

    test('should return a number for a constant input')
      .expression({ $round: 2.500001 })
      .assert<number>(3);

    test('should include null for nullable input')
      .expression({ $round: '$nullable' })
      .assert<number | null>(null);

    test('should include null for optional input')
      .expression({ $round: '$optional' })
      .assert<number | null>(null);

    test('should return only null for null')
      .expression({ $round: null })
      .assert<null>(null);

    test('should accept a second argument')
      .expression({ $round: ['$number', 5] })
      .assert<number>(1.23457);
  });
