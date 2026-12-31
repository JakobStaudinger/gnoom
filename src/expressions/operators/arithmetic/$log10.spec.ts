import { Test } from '../../../testing/test';

Test.new('$log10')
  .withSchema<{
    number: number;
    optional?: number;
    nullable: number | null;
  }>([{ number: 10, nullable: null }])
  .build(({ test }) => {
    test('should return a number')
      .expression({ $log10: '$number' })
      .assert<number>(Math.log10(10));

    test('should return a number for a constant input')
      .expression({ $log10: 2.5 })
      .assert<number>(Math.log10(2.5));

    test('should include null for nullable input')
      .expression({ $log10: '$nullable' })
      .assert<number | null>(null);

    test('should include null for optional input')
      .expression({ $log10: '$optional' })
      .assert<number | null>(null);

    test('should return only null for null')
      .expression({ $log10: null })
      .assert<null>(null);
  });
