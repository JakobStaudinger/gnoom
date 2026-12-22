// $lookup with let variables and a sub-pipeline
import { aggregate } from '../../../src';
import { Order, Review } from '../../schemas';

export const _pipeline = aggregate<Order>()
  .$unwind('$items')
  .$lookup<Review>()({
    from: 'reviews',
    let: { productId: '$items.productId', customerId: '$customerId' },
    pipeline: (p) =>
      p
        .$match({
          $expr: {
            $and: [
              { $eq: ['$productId', '$$productId'] },
              { $eq: ['$customerId', '$$customerId'] }
            ]
          }
        })
        .$sort({ createdAt: -1 })
        .$limit(1)
        .$project({ rating: 1, title: 1 }),
    as: 'review'
  })
  .$unwind({ path: '$review', preserveNullAndEmptyArrays: true })
  .$match({ 'review.rating': { $gte: 4 } })
  .toArray();
