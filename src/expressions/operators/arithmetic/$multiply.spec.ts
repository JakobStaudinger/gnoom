import { Test } from '../../../testing/test';

Test.new('$multiply')
  .withSchema<{
    number: number;
    optional?: number;
    nullable: number | null;
  }>([{ number: 10, nullable: null }])
  .build(({ test }) => {
    test('should return a number')
      .expression({ $multiply: ['$number', 2] })
      .assert<number>(20);

    test('should include null if the first argument is nullable')
      .expression({ $multiply: ['$nullable', 2] })
      .assert<number | null>(null);

    test('should include null if the second argument is optional')
      .expression({ $multiply: ['$number', '$optional'] })
      .assert<number | null>(null);

    test('should return only null if any argument is null')
      .expression({ $multiply: ['$nullable', null] })
      .assert<null>(null);

    test('should include null if a later argument is nullable')
      .expression({ $multiply: ['$number', 2, '$nullable'] })
      .assert<number | null>(null);

    test('should return only null if a later argument is null')
      .expression({ $multiply: ['$number', 2, null] })
      .assert<null>(null);
  });
