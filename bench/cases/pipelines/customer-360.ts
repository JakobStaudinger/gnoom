// Customer overview: lookups + facet + window functions in one pipeline
import { aggregate } from '../../../src';
import { Customer, Order, Review } from '../../schemas';

export const _pipeline = aggregate<Customer>()
  .$match({ tier: { $ne: 'bronze' }, 'preferences.newsletter': true })
  .$lookup<Order>()({
    from: 'orders',
    localField: '_id',
    foreignField: 'customerId',
    pipeline: (p) =>
      p
        .$match({ status: { $ne: 'cancelled' } })
        .$sort({ createdAt: -1 })
        .$limit(50)
        .$project({
          orderNumber: 1,
          createdAt: 1,
          amount: '$payment.amount',
          status: 1
        }),
    as: 'orders'
  })
  .$lookup<Review>()({
    from: 'reviews',
    localField: '_id',
    foreignField: 'customerId',
    as: 'reviews'
  })
  .$addFields({
    orderCount: { $size: '$orders' },
    reviewCount: { $size: '$reviews' },
    lastOrder: { $first: '$orders' },
    defaultAddress: {
      $first: {
        $filter: { input: '$addresses', cond: { $eq: ['$tier', 'gold'] } }
      }
    }
  })
  .$setWindowFields({
    partitionBy: '$tier',
    sortBy: { 'stats.lifetimeValue': -1 },
    output: {
      tierRank: { $rank: {} },
      tierAvgValue: { $avg: '$stats.lifetimeValue' }
    }
  })
  .$facet({
    top: (p) =>
      p
        .$match({ tierRank: { $lte: 10 } })
        .$project({ name: 1, tier: 1, tierRank: 1 }),
    inactive: (p) => p.$match({ orderCount: 0 }).$count('count'),
    byTier: (p) =>
      p.$group({
        _id: '$tier',
        customers: { $sum: 1 },
        avgOrders: { $avg: '$orderCount' },
        avgReviews: { $avg: '$reviewCount' }
      })
  })
  .toArray();
