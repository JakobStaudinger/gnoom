import { Test } from '../../../testing/test';

Test.new('$divide')
  .withSchema<{
    number: number;
    optional?: number;
    nullable: number | null;
  }>([{ number: 10, nullable: null }])
  .build(({ test }) => {
    test('should return a number')
      .expression({ $divide: ['$number', 2] })
      .assert<number>(5);

    test('should include null if the first argument is nullable')
      .expression({ $divide: ['$nullable', 2] })
      .assert<number | null>(null);

    test('should include null if the second argument is optional')
      .expression({ $divide: ['$number', '$optional'] })
      .assert<number | null>(null);

    test('should return only null if any argument is null')
      .expression({ $divide: ['$nullable', null] })
      .assert<null>(null);
  });
