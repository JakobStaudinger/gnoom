import { Test } from '../../../testing/test';

Test.new('$arrayToObject').build(({ test }) => {
  test('should return the correct object shape')
    .expression({
      $arrayToObject: [
        [
          ['a', 1],
          ['b', 2]
        ]
      ]
    })
    .assert<{ a: 1 } & { b: 2 }>();
});
