import { Test } from '../../../testing/test';
import { GnoomError } from '../../../types/error';

Test.new('$rand')
  .withSchema([{}])
  .build(({ test }) => {
    test('should take no arguments')
      .expression({ n: { $rand: {} } })
      .assert<{ n: number }>({ n: expect.any(Number) });

    test('should not accept [] as its argument')
      .expression({ n: { $rand: [] } })
      .assert<{
        n: GnoomError<{
          message: 'Invalid arguments passed to operator "$rand"';
          name: '$rand';
          signature: () => number;
          arguments: unknown;
        }>;
      }>();
  });
