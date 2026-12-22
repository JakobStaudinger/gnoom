// Comparison / element / array query operators on a realistic schema
import { aggregate } from '../../../src';
import { Order } from '../../schemas';

export const _pipeline = aggregate<Order>()
  .$match({
    status: { $in: ['paid', 'shipped'] },
    channel: { $ne: 'store' },
    createdAt: { $gte: new Date('2025-01-01'), $lt: new Date('2026-01-01') },
    'payment.amount': { $gt: 100, $lte: 10_000 },
    couponCode: { $exists: true },
    tags: { $all: ['gift', 'priority'] },
    notes: { $regex: /urgent/i },
    items: { $size: 3 }
  })
  .$match({
    'payment.method': { $nin: ['invoice'] },
    'shipping.cost': { $not: { $gt: 20 } },
    orderNumber: { $type: 'string' }
  })
  .toArray();
