import { ObjectId, Timestamp, UUID } from 'mongodb';
import { Test } from '../testing/test';

Test.new('Constant expressions')
  .withSchema([{}])
  .build(({ test }) => {
    test('should work with numbers').expression(42).assert(42);

    test('should work with strings').expression('hello').assert('hello');

    test('should work with booleans').expression(true).assert(true);

    const objectId = new ObjectId();
    test('should work with ObjectIds').expression(objectId).assert(objectId);

    const uuid = new UUID();
    test('should work with UUIDs').expression(uuid).assert(uuid);

    const date = new Date();
    test('should work with Dates').expression(date).assert(date);

    const timestamp = new Timestamp(1n);
    test('should work with Timestamps').expression(timestamp).assert(timestamp);

    test('should work with arbitrary objects')
      .expression({ hello: 'world' })
      .assert<{ hello: 'world' }>({ hello: 'world' });

    test('should work with arrays')
      .expression(['hello', 1, true])
      .assert<['hello', 1, true]>(['hello', 1, true]);

    test('should work with nested expressions')
      .expression({ greeting: { $concat: ['hello', ' ', 'world'] } })
      .assert<{ greeting: string }>({ greeting: 'hello world' });

    test('should not leak Const')
      .expression({ k: { $cond: [true, { x: 1 }, { x: 2 }] } })
      .assert<{ k: { x: 1 } | { x: 2 } }>();
  });
