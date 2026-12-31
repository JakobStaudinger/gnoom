import { Test } from '../../../testing/test';

Test.new('$sigmoid')
  .withSchema<{
    number: number;
    optional?: number;
    nullable: number | null;
  }>([{ number: 1, nullable: null }])
  .build(({ test }) => {
    test('should return a number')
      .expression({ $sigmoid: '$number' })
      .assert<number>(expect.closeTo(0.73));

    test('should include null for nullable input')
      .expression({ $sigmoid: '$nullable' })
      .assert<number | null>(null);

    test('should include null for optional input')
      .expression({ $sigmoid: '$optional' })
      .assert<number | null>(null);

    test('should return only null for null')
      .expression({ $sigmoid: null })
      .assert<null>(null);
  });
