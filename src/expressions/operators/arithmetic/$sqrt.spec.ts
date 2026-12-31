import { Test } from '../../../testing/test';

Test.new('$sqrt')
  .withSchema<{
    number: number;
    optional?: number;
    nullable: number | null;
  }>([{ number: 16, nullable: null }])
  .build(({ test }) => {
    test('should return a number')
      .expression({ $sqrt: '$number' })
      .assert<number>(4);

    test('should return a number for a constant input')
      .expression({ $sqrt: 9 })
      .assert<number>(3);

    test('should include null for nullable input')
      .expression({ $sqrt: '$nullable' })
      .assert<number | null>(null);

    test('should include null for optional input')
      .expression({ $sqrt: '$optional' })
      .assert<number | null>(null);

    test('should return only null for null')
      .expression({ $sqrt: null })
      .assert<null>(null);
  });
