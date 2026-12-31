import { ObjectId, Timestamp, UUID } from 'mongodb';
import { Test } from '../../../testing/test';

Test.new('$min')
  .withSchema<{ array: number[] }>([{ array: [4, 2, 10] }])
  .build(({ test }) => {
    test('should evaluate to a number when passing in a property')
      .expression({ $min: '$array' })
      .assert<number>(2);

    test('should evaluate to a number when passing in a constant')
      .expression({ $min: [1, 2, 3] })
      .assert<number>(1);

    test('should evaluate to a boolean when passing in a constant')
      .expression({ $min: [true, true] })
      .assert<boolean>(true);

    test('should evaluate to a string when passing in a constant')
      .expression({ $min: ['what', 'is', 'max'] })
      .assert<string>('is');

    test('should evaluate to a Date')
      .expression({ $min: [new Date(), new Date()] })
      .assert<Date>(expect.any(Date));

    test('should evaluate to a Timestamp')
      .expression({ $min: [new Timestamp(0n), new Timestamp(1n)] })
      .assert<Timestamp>(new Timestamp(0n));

    test('should evaluate to an ObjectId')
      .expression({ $min: [new ObjectId(), new ObjectId()] })
      .assert<ObjectId>(expect.any(ObjectId));

    test('should evaluate to a UUID')
      .expression({ $min: [new UUID(), new UUID()] })
      .assert<UUID>(expect.any(UUID));
  });
