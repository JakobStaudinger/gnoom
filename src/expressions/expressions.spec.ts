import { Test } from '../testing/test';
import { EmptyObject } from '../types/object';

Test.new('Expressions').build(({ context }) => {
  context('General')
    .withSchema<{
      n: number;
      s: string;
      nested: {
        b: boolean;
        n: number;
      };
    }>()
    .build(({ withData, test }) => {
      withData([
        {
          n: 10,
          s: 'hello',
          nested: {
            b: true,
            n: 20
          }
        }
      ]);

      test('should accept a constant expression')
        .expression({ $abs: 42 })
        .assert<number>(42);

      test('should not accept a constant of a wrong type')
        .expression({ $abs: true })
        .assertError('Invalid arguments passed to operator "$abs"');

      test('should accept a field path expression that resolves to a number')
        .expression({ $abs: '$n' })
        .assert<number>(10);

      test('should not accept a field path expression of a wrong type')
        .expression({ $abs: '$s' })
        .assertError('Invalid arguments passed to operator "$abs"');

      test(
        'should accept a nested field path expression that resolves to a number'
      )
        .expression({ $abs: '$nested.n' })
        .assert<number>(20);

      test('should accept nested expressions')
        .expression({ $abs: { $add: [2, -3] } })
        .assert<number>(1);
    });

  context('Static input')
    .withSchema<{
      number: number;
      array: number[];
      string: string;
    }>()
    .build(({ withData, test }) => {
      withData([{ number: 12, array: [1, 2, 3], string: 'hello' }]);

      test('should allow literals')
        .expression({ $sigmoid: { input: 12 } })
        .assert<number>();

      test('should not allow expressions even if the type is correct')
        .withSchema<{ input: { input: number } }>()
        .withData([{ input: { input: 12 } }])
        .expression({ $sigmoid: '$input' })
        .assertError('Invalid arguments passed to operator "$sigmoid"');

      test('should allow expressions for sub-fields')
        .expression({ $filter: { input: '$array', cond: true } })
        .assert<number[]>([1, 2, 3]);

      test('should disallow expressions for sub-fields also marked static')
        .expression({ $filter: { input: '$array', as: '$string', cond: true } })
        .assertError('Invalid arguments passed to operator "$filter"');

      test('should allow system variables')
        .expression({
          root: '$$ROOT',
          current: '$$CURRENT',
          now: '$$NOW'
        })
        .assert<{
          root: {
            number: number;
            array: number[];
            string: string;
          };
          current: {
            number: number;
            array: number[];
            string: string;
          };
          now: Date;
        }>({
          root: expect.objectContaining({
            number: 12,
            array: [1, 2, 3],
            string: 'hello'
          }),
          current: expect.objectContaining({
            number: 12,
            array: [1, 2, 3],
            string: 'hello'
          }),
          now: expect.any(Date)
        });
    });

  context('Rest parameters')
    .withSchema<{
      number1: number;
      number2: number;
      number3: number;
      string: string;
    }>()
    .build(({ withData, test }) => {
      withData([{ number1: 1, number2: 2, number3: 3, string: 'four!' }]);

      test('should accept arbitrarily many parameters')
        .expression({
          $add: ['$number1', '$number2', '$number3', 42, 69, '$number1']
        })
        .assert<number>(118);

      test('should require that all non-rest parameters are given')
        .expression({ $add: [1] })
        .assertError('Invalid arguments passed to operator "$add"', {
          runtime: { check: false }
        });

      test('should be type-safe')
        .expression({ $add: ['$number1', '$number2', '$string'] })
        .assertError('Invalid arguments passed to operator "$add"');
    });

  context('Operators with no parameters').build(({ test }) => {
    test('should take an empty object as its value')
      .expression({ $rand: {} })
      .assert<number>();

    test('should not accept paths to an empty object')
      .withSchema<{ empty: EmptyObject }>()
      .withData([{ empty: {} }])
      .expression({ $rand: '$empty' })
      .assertError('Invalid arguments passed to operator "$rand"');

    test('should not accept an empty array')
      .expression({ $rand: [] })
      .assertError('Invalid arguments passed to operator "$rand"', {
        runtime: { check: false }
      });
  });

  context('Overloading')
    .withSchema<{
      date1: Date;
      date2: Date;
      number1: number;
      number2: number;
    }>()
    .build(({ withData, test }) => {
      withData([
        {
          date1: new Date('1900-01-01'),
          date2: new Date('1970-01-01'),
          number1: 86_400_000,
          number2: 31_536_000_000
        }
      ]);

      test('should add two numbers and result in a number')
        .expression({ $add: ['$number1', '$number2'] })
        .assert<number>(31_622_400_000);

      test('should add a Date and a number and result in a Date')
        .expression({
          $add: ['$date1', '$number2']
        })
        .assert<Date>(new Date('1901-01-01'));

      test('should subtract a number from a Date and return a Date')
        .expression({ $subtract: ['$date1', '$number1'] })
        .assert<Date>(new Date('1899-12-31'));

      test('should subtract a Date from another Date and return a number')
        .expression({ $subtract: ['$date1', '$date2'] })
        .assert<number>(-2_208_988_800_000);

      test('should subtract a number from another number and return a number')
        .expression({ $subtract: ['$number1', '$number2'] })
        .assert<number>(-31_449_600_000);
    });
});
