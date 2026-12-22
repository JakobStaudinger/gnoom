// $project in inclusion, exclusion and computed form
import { aggregate } from '../../../src';
import { Order } from '../../schemas';

export const _inclusion = aggregate<Order>()
  .$project({ orderNumber: 1, status: 1, createdAt: 1, items: 1 })
  .toArray();

export const _exclusion = aggregate<Order>()
  .$project({ items: 0, shipping: 0, notes: 0, tags: 0 })
  .toArray();

export const _computed = aggregate<Order>()
  .$project({
    _id: 0,
    orderNumber: 1,
    city: '$shipping.address.city',
    amount: '$payment.amount',
    itemCount: { $size: '$items' },
    paid: { $gt: ['$payment.amount', 0] },
    summary: { status: '$status', channel: '$channel' }
  })
  .$match({ paid: true, itemCount: { $gt: 1 } })
  .toArray();
