// Error path: an error introduced early in a long pipeline that only surfaces at toArray
import { aggregate } from '../../../src';
import { Order } from '../../schemas';

aggregate<Order>()
  .$addFields({ broken: { $subtract: ['$status', 1] } })
  .$match({ status: 'paid' })
  .$addFields({ a: { $size: '$items' } })
  .$addFields({ b: { $add: ['$a', 1] } })
  .$unwind('$items')
  .$group({ _id: '$customerId', n: { $sum: 1 }, broken: { $first: '$broken' } })
  .$addFields({ c: { $multiply: ['$n', 2] } })
  .$sort({ c: -1 })
  // @ts-expect-error error from first stage propagates
  .toArray();
