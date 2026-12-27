import { expectTypeOf } from 'expect-type';
import { evaluate } from '../../../testing/evaluate';

describe('$literal', () => {
  it('should work with numbers', () => {
    const result = evaluate()({ $literal: 42 });
    expectTypeOf(result).toEqualTypeOf<42>();
  });

  it('should work with booleans', () => {
    const result = evaluate()({ $literal: true });
    expectTypeOf(result).toEqualTypeOf<true>();
  });

  it('should work with strings', () => {
    const result = evaluate()({ $literal: '$foo' });
    expectTypeOf(result).toEqualTypeOf<'$foo'>();
  });

  it('should work with arrays', () => {
    const result = evaluate()({ $literal: ['$foo', 42, true] });
    expectTypeOf(result).toEqualTypeOf<['$foo', 42, true]>();
  });

  it('should work with arrays of arrays', () => {
    const result = evaluate()({ $literal: [['$foo', 42, true]] });
    expectTypeOf(result).toEqualTypeOf<[['$foo', 42, true]]>();
  });

  it('should work with objects', () => {
    const result = evaluate()({
      $literal: {
        foo: 42,
        nested: {
          array: ['$foo', true]
        }
      }
    });
    expectTypeOf(result).toEqualTypeOf<{
      foo: 42;
      nested: {
        array: ['$foo', true];
      };
    }>();
  });

  it('should work with empty arrays', () => {
    const result = evaluate()({ $literal: [] });
    expectTypeOf(result).toEqualTypeOf<[]>();
  });
});
