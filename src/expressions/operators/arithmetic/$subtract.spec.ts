import { Test } from '../../../testing/test';

Test.new('$subtract')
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
      date: new Date('1970-01-01'),
      nullable: null,
      nullableDate: null,
      whatever: 12
    }
  ])
  .build(({ test }) => {
    test('should return a number')
      .expression({ $subtract: ['$number', 2] })
      .assert<number>(8);

    test('should return a date when subtracting a number from a date')
      .expression({ $subtract: ['$date', 2] })
      .assert<Date>(new Date('1969-12-31T23:59:59.998Z'));

    test('should return a number when subtracting dates')
      .expression({ $subtract: ['$date', '$date'] })
      .assert<number>(0);

    test('should include null for nullable numbers')
      .expression({ $subtract: ['$number', '$optional'] })
      .assert<number | null>(null);

    test('should include null for a nullable date minus a number')
      .expression({ $subtract: ['$nullableDate', 2] })
      .assert<Date | null>(null);

    test('should include null when subtracting nullable dates')
      .expression({ $subtract: ['$date', '$nullableDate'] })
      .assert<number | null>(null);

    test('should return only null if any argument is null')
      .expression({ $subtract: ['$date', null] })
      .assert<null>(null);

    test('should return only null if the first argument is null')
      .expression({ $subtract: [null, '$date'] })
      .assert<null>(null);

    test('should return Date | number for a mixed input type')
      .expression({ $subtract: ['$whatever', 2] })
      .assert<Date | number>(10);
  });
