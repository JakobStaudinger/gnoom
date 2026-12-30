import { Test } from '../testing/test';

Test.new('$median')
  .withSchema<{ number: number }>()
  .build(({ withData, test }) => {
    withData([
      { number: 1 },
      { number: 2 },
      { number: 3 },
      { number: 6 },
      { number: 41000 }
    ]);

    test('should return the median of all documents')
      .accumulator({ $median: { input: '$number', method: 'approximate' } })
      .assert<number>(3);

    test('should work with constants')
      .accumulator({ $median: { input: 1, method: 'approximate' } })
      .assert<number>(1);
  });
