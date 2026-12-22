// Deeply nested expression trees (expressions inside expressions inside expressions)
import { aggregate } from '../../../src';
import { Order } from '../../schemas';

export const _pipeline = aggregate<Order>()
  .$addFields({
    score: {
      $add: [
        {
          $multiply: [
            {
              $subtract: [
                '$payment.amount',
                { $multiply: ['$shipping.cost', 2] }
              ]
            },
            { $cond: [{ $eq: ['$channel', 'web'] }, 1.1, 1] }
          ]
        },
        {
          $divide: [
            { $add: [{ $size: '$items' }, { $size: '$tags' }] },
            { $max: [1, { $size: '$items' }] }
          ]
        }
      ]
    },
    label: {
      $concat: [
        { $toUpper: { $substrCP: ['$status', 0, 1] } },
        { $substrCP: ['$status', 1, { $strLenCP: '$status' }] },
        ' / ',
        { $cond: [{ $gt: [{ $size: '$items' }, 5] }, 'large', 'regular'] }
      ]
    }
  })
  .toArray();
