import { Test } from '../../../testing/test';

Test.new('$reduce')
  .withSchema<{ tags: string[] }>([{ tags: ['1', '2'] }])
  .build(({ test }) => {
    test('should not leak Const from object results')
      .expression({
        $reduce: { input: '$tags', initialValue: 0, in: { x: 1 } }
      })
      .assert<{ x: 1 }>({ x: 1 });
  });
