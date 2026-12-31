import { Test } from '../../../testing/test';

Test.new('$log')
  .withSchema<{
    number: number;
    optional?: number;
    nullable: number | null;
  }>([{ number: 10, nullable: null }])
  .build(({ test }) => {
    test('should return a number')
      .expression({ $log: ['$number', 3] })
      .assert<number>(Math.log(10) / Math.log(3));

    test('should include null if the first argument is nullable')
      .expression({ $log: ['$nullable', 3] })
      .assert<number | null>(null);

    test('should include null if the second argument is optional')
      .expression({ $log: ['$number', '$optional'] })
      .assert<number | null>(null);

    test('should return only null if any argument is null')
      .expression({ $log: ['$nullable', null] })
      .assert<null>(null);
  });
