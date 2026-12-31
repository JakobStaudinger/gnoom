import { Test } from '../../../testing/test';

Test.new('$trunc')
  .withSchema<{
    number: number;
    places: number;
    optional?: number;
    nullable: number | null;
    date: Date;
    nullableDate: Date | null;
  }>([
    {
      number: 1.2345678,
      places: 3,
      nullable: null,
      date: new Date('1970-01-01'),
      nullableDate: null
    }
  ])
  .build(({ test }) => {
    test('should return a number')
      .expression({ $trunc: ['$number', 2] })
      .assert<number>(1.23);

    test(
      'should allow dynamically specifying the amount of places to truncate to'
    )
      .expression({ $trunc: ['$number', '$places'] })
      .assert<number>(1.234);

    test('should include null if the first argument is nullable')
      .expression({ $trunc: ['$nullable', 2] })
      .assert<number | null>(null);

    test('should include null if the second argument is optional')
      .expression({ $trunc: ['$number', '$optional'] })
      .assert<number | null>(null);

    test('should return only null if any argument is null')
      .expression({ $trunc: ['$nullable', null] })
      .assert<null>(null);

    test('should not require the second argument')
      .expression({ $trunc: ['$number'] })
      .assert<number>(1);

    test('should include null for nullable input without a second argument')
      .expression({ $trunc: ['$nullable'] })
      .assert<number | null>(null);

    test('should accept a single argument without an array')
      .expression({ $trunc: '$nullable' })
      .assert<number | null>(null);
  });
