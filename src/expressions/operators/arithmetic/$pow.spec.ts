import { Test } from '../../../testing/test';

Test.new('$pow')
  .withSchema<{
    number: number;
    optional?: number;
    nullable: number | null;
  }>([{ number: 3, nullable: null }])
  .build(({ test }) => {
    test('should return a number')
      .expression({ $pow: ['$number', 2] })
      .assert<number>(9);

    test('should include null if the first argument is nullable')
      .expression({ $pow: ['$nullable', 2] })
      .assert<number | null>(null);

    test('should include null if the second argument is optional')
      .expression({ $pow: ['$number', '$optional'] })
      .assert<number | null>(null);

    test('should return only null if any argument is null')
      .expression({ $pow: ['$nullable', null] })
      .assert<null>(null);
  });
