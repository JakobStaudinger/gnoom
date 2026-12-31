import { Test } from '../../../testing/test';

Test.new('$meta')
  .withSchema<{ value: string }>()
  .build(({ test }) => {
    test('should return number for textScore')
      .expression({ $meta: 'textScore' })
      .assert<number>();

    test('should return highlights for searchHighlights')
      .expression({ $meta: 'searchHighlights' })
      .assert<
        {
          path: string;
          score?: number;
          texts: { value: string; type: 'hit' | 'text' }[];
        }[]
      >();
  });
