import { ObjectId, Timestamp, UUID } from 'mongodb';
import { Test } from '../../../testing/test';

Test.new('$max')
  .withSchema<{ array: number[] }>([{ array: [4, 2, 10] }])
  .build(({ test }) => {
    test('should evaluate to a number when passing in a property')
      .expression({ $max: '$array' })
      .assert<number>(10);

    test('should evaluate to a number when passing in a constant')
      .expression({ $max: [1, 2, 3] })
      .assert<number>(3);

    test('should evaluate to a boolean when passing in a constant')
      .expression({ $max: [true, true] })
      .assert<boolean>(true);

    test('should evaluate to a string when passing in a constant')
      .expression({ $max: ['what', 'is', 'max'] })
      .assert<string>('what');

    test('should evaluate to a Date')
      .expression({ $max: [new Date(), new Date()] })
      .assert<Date>(expect.any(Date));

    test('should evaluate to a Timestamp')
      .expression({ $max: [new Timestamp(0n), new Timestamp(1n)] })
      .assert<Timestamp>(new Timestamp(1n));

    test('should evaluate to an ObjectId')
      .expression({ $max: [new ObjectId(), new ObjectId()] })
      .assert<ObjectId>(expect.any(ObjectId));

    test('should evaluate to a UUID')
      .expression({ $max: [new UUID(), new UUID()] })
      .assert<UUID>(expect.any(UUID));
  });
