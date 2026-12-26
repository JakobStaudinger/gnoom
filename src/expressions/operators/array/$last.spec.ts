import { expectTypeOf } from 'expect-type';
import { evaluate } from '../../../testing/evaluate';
import { InitialState } from '../../../types/aggregate-state';
import { DatabaseInstance } from '../../../testing/database-instance';
import { ObjectId } from 'mongodb';
import { aggregate } from '../../../aggregate';

describe('$last', () => {
  type Input = {
    array: number[];
    tuple: [string, number, boolean];
  };

  it('should return the last element of an array', () => {
    const result = evaluate<InitialState<Input>>()({ $last: '$array' });
    expectTypeOf(result).toEqualTypeOf<number>();
  });

  it('should work with tuple types', () => {
    const result = evaluate<InitialState<Input>>()({ $last: '$tuple' });
    expectTypeOf(result).toEqualTypeOf<boolean>();
  });

  it('should work with constants', () => {
    const result = evaluate<InitialState<Input>>()({
      $last: { $literal: [1, 2, true] }
    });
    expectTypeOf(result).toEqualTypeOf<true>();
  });

  describe('runtime', () => {
    let database: DatabaseInstance;

    beforeAll(async () => {
      database = await DatabaseInstance.new();
    });

    beforeEach(async () => {
      await database.drop();
    });

    afterAll(async () => {
      await database.close();
    });

    it('should return the last element of the array', async () => {
      interface TestDocument {
        _id: ObjectId;
        array: number[];
      }

      await database.insertData({
        test: [{ _id: new ObjectId(), array: [1, 2, 3] } satisfies TestDocument]
      });

      const result = await aggregate<TestDocument>()
        .$replaceWith({ n: { $last: '$array' } })
        .execute(database.collection('test'));

      expect(result[0]).toEqual({ n: 3 });
    });

    it('should return the last element of the literal array', async () => {
      interface TestDocument {
        _id: ObjectId;
        array: number[];
      }

      await database.insertData({
        test: [{ _id: new ObjectId(), array: [4, 5, 6] } satisfies TestDocument]
      });

      const result = await aggregate<TestDocument>()
        .$replaceWith({ n: { $last: { $literal: [1, 2, 3] } } })
        .execute(database.collection('test'));

      expect(result[0]).toEqual({ n: 3 });
    });

    it('should handle literal arrays with one item', async () => {
      interface TestDocument {
        _id: ObjectId;
        array: number[];
      }

      await database.insertData({
        test: [{ _id: new ObjectId(), array: [4, 5, 6] } satisfies TestDocument]
      });

      const result = await aggregate<TestDocument>()
        .$replaceWith({ n: { $last: [[1, 2, 3]] } })
        .execute(database.collection('test'));

      expect(result[0]).toEqual({ n: 3 });
    });

    it('should return an array when using literal and nested arrays', async () => {
      interface TestDocument {
        _id: ObjectId;
        array: number[];
      }

      await database.insertData({
        test: [{ _id: new ObjectId(), array: [4, 5, 6] } satisfies TestDocument]
      });

      const result = await aggregate<TestDocument>()
        .$replaceWith({ n: { $last: { $literal: [[1, 2, 3]] } } })
        .execute(database.collection('test'));

      expect(result[0]).toEqual({ n: [1, 2, 3] });
    });
  });
});
