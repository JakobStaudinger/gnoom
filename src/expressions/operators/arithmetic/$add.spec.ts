import { Test } from '../../../testing/test';

Test.new('$add')
  .withSchema<{
    number: number;
    optional?: number;
    nullable: number | null;
    date: Date;
    nullableDate: Date | null;
    whatever: Date | number;
  }>([
    {
      number: 10,
      nullable: null,
      date: new Date('1970-01-01'),
      nullableDate: null,
      whatever: 10
    }
  ])
  .build(({ test }) => {
    test('should return a number')
      .expression({ $add: ['$number', 2, 3] })
      .assert<number>(15);

    test('should return a date')
      .expression({ $add: ['$date', 2] })
      .assert<Date>(new Date('1970-01-01T00:00:00.002Z'));

    test('should include null for nullable numbers')
      .expression({ $add: ['$nullable', 2] })
      .assert<number | null>(null);

    test('should include null for nullable dates')
      .expression({ $add: ['$nullableDate', 2] })
      .assert<Date | null>(null);

    test('should include null if a later argument is optional')
      .expression({ $add: ['$date', 2, '$optional'] })
      .assert<Date | null>(null);

    test('should return only null if any argument is null')
      .expression({ $add: ['$date', null] })
      .assert<null>(null);

    test('should return only null if the first argument is null')
      .expression({ $add: [null, 2] })
      .assert<null>(null);

    test('should return Date | number if the first argument can be either')
      .expression({ $add: ['$whatever', 2] })
      .assert<Date | number>(12);
  });
