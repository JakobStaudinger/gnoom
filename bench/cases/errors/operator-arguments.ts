// Error path: invalid operator arguments. Errors are expected (and asserted via
// ts-expect-error directives), the benchmark measures how expensive producing them is.
import { aggregate } from '../../../src';
import { Order } from '../../schemas';

aggregate<Order>()
  .$addFields({ bad: { $add: ['$orderNumber', '$payment.amount'] } })
  // @ts-expect-error string + number
  .toArray();

aggregate<Order>()
  .$addFields({ bad: { $concat: ['$orderNumber', '$payment.amount'] } })
  // @ts-expect-error concat with number
  .toArray();

aggregate<Order>()
  .$addFields({
    bad: { $multiply: [{ $toUpper: '$status' }, { $size: '$items' }] }
  })
  // @ts-expect-error multiply string
  .toArray();

aggregate<Order>()
  .$group({
    _id: '$status',
    total: { $sum: '$orderNumber' },
    avg: { $avg: '$tags' }
  })
  // @ts-expect-error accumulators on wrong types
  .toArray();
