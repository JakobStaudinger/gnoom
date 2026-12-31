import { Test } from '../testing/test';

Test.new('Field path expressions')
  .withSchema<{
    n: number;
    complex: 42 | true | 'hi';
    arrayOfArrays: {
      nestedArray: number[];
    }[];
    nested: {
      value: boolean;
    };
    nullable: {
      foo: string;
    } | null;
    optional?: {
      bar: number;
    };
    arrayOfObjects: {
      value: number;
    }[];
    very: {
      deeply: {
        nested: {
          value: number;
        };
      };
    };
    matrix: { name: string; value: boolean }[][][];
    complexNested: {
      array: {
        values: number[];
      }[];
    }[];
  }>()
  .build(({ withData, test }) => {
    withData([
      {
        arrayOfArrays: [{ nestedArray: [1, 2] }, { nestedArray: [2, 3] }],
        arrayOfObjects: [{ value: 1 }, { value: 2 }],
        complex: true,
        complexNested: [],
        matrix: [[[{ name: 'test', value: true }]]],
        n: 42,
        nested: { value: true },
        nullable: null,
        very: { deeply: { nested: { value: 120 } } }
      }
    ]);

    test('should evaluate to the type of the property')
      .expression('$n')
      .assert<number>(42);

    test('should retain the exact type of the property')
      .expression('$complex')
      .assert<42 | true | 'hi'>(true);

    test('should support nested property access')
      .expression('$nested.value')
      .assert<boolean>(true);

    // TODO: fix typing
    test('should support accessing properties of nullable nested objects')
      .expression('$nullable.foo')
      .assert<string | null>(undefined);

    test('should support accessing properties of optional nested objects')
      .expression('$optional.bar')
      .assert<number | undefined>(undefined);

    test('should evaluate to the correct type for nested arrays')
      .expression('$arrayOfArrays.nestedArray')
      .assert<number[][]>([
        [1, 2],
        [2, 3]
      ]);

    test('should evaluate to the correct type for an array of objects')
      .expression('$arrayOfObjects.value')
      .assert<number[]>([1, 2]);

    test('should support partial paths')
      .expression('$very.deeply')
      .assert<{ nested: { value: number } }>({ nested: { value: 120 } });

    test('should not allow nested property access of multi-dimensional arrays')
      .expression('$matrix.name')
      .assertError(
        'Cannot access property "name" of multi-dimensional array at "$matrix."',
        { runtime: { check: false } }
      );

    test('should support complex nested array paths (top-level)')
      .expression('$complexNested')
      .assert<{ array: { values: number[] }[] }[]>();

    test('should support complex nested array paths (1 level deep)')
      .expression('$complexNested.array')
      .assert<{ values: number[] }[][]>();

    test('should support complex nested array paths (full depth)')
      .expression('$complexNested.array.values')
      .assert<number[][][]>();
  });
