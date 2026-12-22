// $facet with several multi-stage sub-pipelines (typical search result page)
import { aggregate } from '../../../src';
import { Product } from '../../schemas';

export const _pipeline = aggregate<Product>()
  .$match({ discontinued: false })
  .$facet({
    results: (p) =>
      p
        .$sort({ 'ratings.average': -1 })
        .$skip(0)
        .$limit(20)
        .$project({ name: 1, price: 1, ratings: 1 }),
    total: (p) => p.$count('count'),
    byCategory: (p) =>
      p
        .$unwind('$categories')
        .$group({ _id: '$categories', count: { $sum: 1 } })
        .$sort({ count: -1 }),
    priceStats: (p) =>
      p.$group({
        _id: null,
        min: { $min: '$price' },
        max: { $max: '$price' },
        avg: { $avg: '$price' }
      }),
    stock: (p) =>
      p.$unwind('$stock').$group({
        _id: '$stock.warehouse',
        quantity: { $sum: '$stock.quantity' }
      })
  })
  .$addFields({ totalCount: { $arrayElemAt: ['$total.count', 0] } })
  .toArray();
