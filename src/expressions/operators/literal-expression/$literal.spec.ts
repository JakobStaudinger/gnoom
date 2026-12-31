import { Test } from '../../../testing/test';

Test.new('$literal')
  .withSchema([{}])
  .build(({ test }) => {
    test('should work with numbers')
      .expression({ $literal: 42 })
      .assert<42>(42);

    test('should work with booleans')
      .expression({ $literal: true })
      .assert<true>(true);

    test('should work with strings')
      .expression({ $literal: '$foo' })
      .assert<'$foo'>('$foo');

    test('should work with arrays')
      .expression({ $literal: ['$foo', 42, true] })
      .assert<['$foo', 42, true]>(['$foo', 42, true]);

    test('should work with arrays of arrays')
      .expression({ $literal: [['$foo', 42, true]] })
      .assert<[['$foo', 42, true]]>([['$foo', 42, true]]);

    test('should work with objects')
      .expression({
        $literal: {
          foo: 42,
          nested: {
            array: ['$foo', true]
          }
        }
      })
      .assert<{
        foo: 42;
        nested: {
          array: ['$foo', true];
        };
      }>({
        foo: 42,
        nested: { array: ['$foo', true] }
      });

    test('should work with empty arrays')
      .expression({ $literal: [] })
      .assert<[]>([]);
  });
