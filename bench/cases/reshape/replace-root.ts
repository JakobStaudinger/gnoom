// $replaceRoot / $replaceWith, including $mergeObjects
import { aggregate } from '../../../src';
import { Order } from '../../schemas';

export const _replaceRoot = aggregate<Order>()
  .$replaceRoot({ newRoot: '$shipping.address' })
  .$match({ country: 'AT' })
  .toArray();

export const _replaceWith = aggregate<Order>()
  .$replaceWith({
    // NOTE: interfaces (e.g. '$items' -> OrderItem) are rejected by $mergeObjects
    // because they are not assignable to Record<string, unknown>
    $mergeObjects: [
      '$payment',
      { orderId: '$_id', status: '$status', createdAt: '$createdAt' }
    ]
  })
  .toArray();

export const _computed = aggregate<Order>()
  .$replaceWith({
    id: '$_id',
    total: { $add: ['$payment.amount', '$shipping.cost'] },
    customer: '$customerId'
  })
  .$match({ total: { $gt: 10 } })
  .toArray();
