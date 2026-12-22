// The most common $group shapes: count by key and sum by key
import { aggregate } from '../../../src';
import { Order } from '../../schemas';

export const _count = aggregate<Order>()
  .$group({ _id: '$status', count: { $sum: 1 } })
  .$sort({ count: -1 })
  .toArray();

export const _sum = aggregate<Order>()
  .$group({ _id: '$customerId', revenue: { $sum: '$payment.amount' } })
  .$match({ revenue: { $gt: 1000 } })
  .toArray();

export const _all = aggregate<Order>()
  .$group({ _id: null, total: { $sum: '$payment.amount' }, n: { $count: {} } })
  .toArray();
