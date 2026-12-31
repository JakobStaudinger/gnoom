import { Test } from '../../../testing/test';

Test.new('$abs')
  .withSchema<{
    number: number;
    optional?: number;
    nullable: number | null;
    maybe?: number | null | undefined;
  }>([{ number: 10, nullable: null }])
  .build(({ test }) => {
    test('should return a number')
      .expression({ $abs: '$number' })
      .assert<number>(10);

    test('should return a number for a constant input')
      .expression({ $abs: -42 })
      .assert<number>(42);

    test('should include null in the output for nullable input')
      .expression({ $abs: '$nullable' })
      .assert<number | null>(null);

    test('should return only null if the input can only ever be null')
      .expression({ $abs: null })
      .assert<null>(null);

    test('should never return undefined')
      .expression({ $abs: '$optional' })
      .assert<number | null>(null);

    test('should return only null if the input can only ever be undefined')
      .expression({ $abs: undefined })
      .assert<null>(null);
  });
