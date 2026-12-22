// Nested $and / $or / $nor which drive type narrowing
import { aggregate } from '../../../src';
import { Order } from '../../schemas';

export const _pipeline = aggregate<Order>()
  .$match({
    $or: [
      { status: 'paid', 'payment.method': 'card' },
      { status: 'shipped', 'shipping.method': 'express' },
      {
        $and: [
          { channel: 'store' },
          { $or: [{ 'payment.amount': { $gt: 500 } }, { tags: 'vip' }] }
        ]
      }
    ],
    $nor: [{ status: 'cancelled' }, { couponCode: null }]
  })
  .toArray();
