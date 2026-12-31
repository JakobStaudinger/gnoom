import { Test } from '../../../testing/test';

Test.new('$mod')
  .withSchema<{
    number: number;
    optional?: number;
    nullable: number | null;
  }>([{ number: 11, nullable: null }])
  .build(({ test }) => {
    test('should return a number')
      .expression({ $mod: ['$number', 2] })
      .assert<number>(1);

    test('should include null if the first argument is nullable')
      .expression({ $mod: ['$nullable', 2] })
      .assert<number | null>(null);

    test('should include null if the second argument is optional')
      .expression({ $mod: ['$number', '$optional'] })
      .assert<number | null>(null);

    test('should return only null if any argument is null')
      .expression({ $mod: ['$nullable', null] })
      .assert<null>(null);
  });
