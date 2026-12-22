// All the commonly used accumulators in one $group
import { aggregate } from '../../../src';
import { Order } from '../../schemas';

export const _pipeline = aggregate<Order>()
  .$group({
    _id: '$customerId',
    orders: { $sum: 1 },
    revenue: { $sum: '$payment.amount' },
    avgAmount: { $avg: '$payment.amount' },
    minAmount: { $min: '$payment.amount' },
    maxAmount: { $max: '$payment.amount' },
    firstOrderAt: { $min: '$createdAt' },
    lastOrderAt: { $max: '$createdAt' },
    firstStatus: { $first: '$status' },
    lastStatus: { $last: '$status' },
    orderNumbers: { $push: '$orderNumber' },
    channels: { $addToSet: '$channel' },
    stdDev: { $stdDevPop: '$payment.amount' },
    stdDevSamp: { $stdDevSamp: '$payment.amount' },
    median: { $median: { input: '$payment.amount', method: 'approximate' } },
    p95: {
      $percentile: {
        input: '$payment.amount',
        p: [0.95],
        method: 'approximate'
      }
    },
    top3: {
      $topN: { n: 3, sortBy: { 'payment.amount': -1 }, output: '$orderNumber' }
    },
    bottom: { $bottom: { sortBy: { createdAt: 1 }, output: '$status' } },
    lastTwo: { $lastN: { input: '$orderNumber', n: 2 } },
    maxThree: { $maxN: { input: '$payment.amount', n: 3 } },
    shippingInfo: { $mergeObjects: '$shipping' }
  })
  .$match({ orders: { $gte: 2 } })
  .toArray();
