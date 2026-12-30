import { Test } from '../testing/test';

Test.new('$percentile')
  .withSchema<{ number: number }>()
  .build(({ withData, test }) => {
    withData([
      { number: 1 },
      { number: 2 },
      { number: 3 },
      { number: 6 },
      { number: 41000 }
    ]);

    test('should return the given percentile of all documents')
      .accumulator({
        $percentile: { input: '$number', method: 'approximate', p: [0.25, 0.8] }
      })
      .assert<number[]>([2, 6]);

    test('should work with constants')
      .accumulator({
        $percentile: { input: 1, method: 'approximate', p: [0.37] }
      })
      .assert<number[]>([1]);
  });
