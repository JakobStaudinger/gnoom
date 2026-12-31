import { Test } from '../../../testing/test';

Test.new('$let').build(({ test }) => {
  test('should not leak Const from a scalar')
    .expression({ $let: { vars: { a: 1 }, in: 'q' } })
    .assert<'q'>();

  test('should not leak Const from an object')
    .expression({ $let: { vars: { a: 1 }, in: { x: 1 } } })
    .assert<{ x: 1 }>();
});
