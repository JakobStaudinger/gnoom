// Accumulators whose input is a non-trivial expression
import { aggregate } from '../../../src';
import { Order } from '../../schemas';

export const _pipeline = aggregate<Order>()
  .$unwind('$items')
  .$group({
    _id: { sku: '$items.sku', channel: '$channel' },
    revenue: { $sum: { $multiply: ['$items.quantity', '$items.unitPrice'] } },
    discounted: {
      $sum: {
        $cond: [
          { $gt: [{ $ifNull: ['$items.discount', 0] }, 0] },
          '$items.quantity',
          0
        ]
      }
    },
    avgPrice: {
      $avg: {
        $subtract: ['$items.unitPrice', { $ifNull: ['$items.discount', 0] }]
      }
    },
    maxQty: { $max: { $abs: '$items.quantity' } },
    names: { $addToSet: { $toUpper: '$items.name' } }
  })
  .toArray();
