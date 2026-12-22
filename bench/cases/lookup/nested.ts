// Lookups nested inside lookup sub-pipelines (3 levels)
import { aggregate } from '../../../src';
import { Customer, Order, Product, Review } from '../../schemas';

export const _pipeline = aggregate<Customer>()
  .$lookup<Order>()({
    from: 'orders',
    localField: '_id',
    foreignField: 'customerId',
    pipeline: (orders) =>
      orders
        .$match({ status: { $ne: 'cancelled' } })
        .$unwind('$items')
        .$lookup<Product>()({
          from: 'products',
          localField: 'items.productId',
          foreignField: '_id',
          pipeline: (products) =>
            products
              .$lookup<Review>()({
                from: 'reviews',
                localField: '_id',
                foreignField: 'productId',
                pipeline: (reviews) =>
                  reviews.$group({ _id: null, avg: { $avg: '$rating' } }),
                as: 'ratingSummary'
              })
              .$project({ name: 1, price: 1, ratingSummary: 1 }),
          as: 'product'
        })
        .$unwind('$product'),
    as: 'orders'
  })
  .$addFields({ orderCount: { $size: '$orders' } })
  .toArray();
