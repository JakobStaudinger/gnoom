import { Test } from '../../../testing/test';

Test.new('$ln')
  .withSchema<{
    number: number;
    optional?: number;
    nullable: number | null;
  }>([{ number: 10, nullable: null }])
  .build(({ test }) => {
    test('should return a number')
      .expression({ $ln: '$number' })
      .assert<number>(Math.log(10));

    test('should return a number for a constant input')
      .expression({ $ln: 2.5 })
      .assert<number>(Math.log(2.5));

    test('should include null for nullable input')
      .expression({ $ln: '$nullable' })
      .assert<number | null>(null);

    test('should include null for optional input')
      .expression({ $ln: '$optional' })
      .assert<number | null>(null);

    test('should return only null for null')
      .expression({ $ln: null })
      .assert<null>(null);
  });
