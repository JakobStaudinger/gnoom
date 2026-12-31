import { Test } from '../../../testing/test';

Test.new('$exp')
  .withSchema<{
    number: number;
    optional?: number;
    nullable: number | null;
  }>([{ number: 10, nullable: null }])
  .build(({ test }) => {
    test('should return a number')
      .expression({ $exp: '$number' })
      .assert<number>(Math.exp(10));

    test('should return a number for a constant input')
      .expression({ $exp: 2.5 })
      .assert<number>(Math.exp(2.5));

    test('should include null for nullable input')
      .expression({ $exp: '$nullable' })
      .assert<number | null>(null);

    test('should include null for optional input')
      .expression({ $exp: '$optional' })
      .assert<number | null>(null);

    test('should return only null for null')
      .expression({ $exp: null })
      .assert<null>(null);
  });
