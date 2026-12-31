import { Test } from '../../../testing/test';

Test.new('$floor')
  .withSchema<{
    number: number;
    optional?: number;
    nullable: number | null;
  }>([{ number: 2.3, nullable: null }])
  .build(({ test }) => {
    test('should return a number')
      .expression({ $floor: '$number' })
      .assert<number>(2);

    test('should return a number for a constant input')
      .expression({ $floor: 2.5 })
      .assert<number>(2);

    test('should include null for nullable input')
      .expression({ $floor: '$nullable' })
      .assert<number | null>(null);

    test('should include null for optional input')
      .expression({ $floor: '$optional' })
      .assert<number | null>(null);

    test('should return only null for null')
      .expression({ $floor: null })
      .assert<null>(null);
  });
