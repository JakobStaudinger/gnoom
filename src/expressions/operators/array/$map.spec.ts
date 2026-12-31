import { Test } from '../../../testing/test';

Test.new('$map')
  .withSchema<{ tags: string[] }>([{ tags: ['1', 'two'] }])
  .build(({ test }) => {
    test('should not leak Const from scalar results')
      .expression({ $map: { input: '$tags', in: 'z' } })
      .assert<'z'[]>(['z', 'z']);

    test('should not leak Const from object results')
      .expression({ $map: { input: '$tags', in: { x: 1 } } })
      .assert<{ x: 1 }[]>([{ x: 1 }, { x: 1 }]);
  });
