import { Test } from '../../../testing/test';

Test.new('$ceil')
  .withSchema<{
    number: number;
    optional?: number;
    nullable: number | null;
  }>([{ number: 2.3, nullable: null }])
  .build(({ test }) => {
    test('should return a number')
      .expression({ $ceil: '$number' })
      .assert<number>(3);

    test('should return a number for a constant input')
      .expression({ $ceil: 2.5 })
      .assert<number>(3);

    test('should include null for nullable input')
      .expression({ $ceil: '$nullable' })
      .assert<number | null>(null);

    test('should include null for optional input')
      .expression({ $ceil: '$optional' })
      .assert<number | null>(null);

    test('should return only null for null')
      .expression({ $ceil: null })
      .assert<null>(null);
  });
