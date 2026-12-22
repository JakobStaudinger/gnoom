// $expr allows full aggregation expressions inside $match
import { aggregate } from '../../../src';
import { Order, Product } from '../../schemas';

export const _order = aggregate<Order>()
  .$match({
    $expr: {
      $and: [
        { $gt: ['$payment.amount', '$shipping.cost'] },
        { $eq: [{ $size: '$items' }, 3] },
        { $lt: ['$createdAt', '$updatedAt'] },
        { $in: ['$status', ['paid', 'shipped']] }
      ]
    }
  })
  .toArray();

export const _product = aggregate<Product>()
  .$match({
    discontinued: false,
    $expr: {
      $gt: [
        { $multiply: ['$price', { $subtract: [1, 0.2] }] },
        { $divide: ['$ratings.average', '$ratings.count'] }
      ]
    }
  })
  .toArray();
