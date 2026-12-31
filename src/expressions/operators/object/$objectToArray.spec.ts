import { Test } from '../../../testing/test';

Test.new('$objectToArray').build(({ test }) => {
  test('should not expose the Const marker as a key')
    .expression({ $objectToArray: { a: 1 } })
    .assert<['a', 1]>();
});
