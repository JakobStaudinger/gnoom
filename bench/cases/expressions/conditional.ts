// Conditional operators: $cond (both forms), $switch with many branches, $ifNull
import { aggregate } from '../../../src';
import { Order } from '../../schemas';

export const _pipeline = aggregate<Order>()
  .$addFields({
    isBig: { $cond: [{ $gt: ['$payment.amount', 1000] }, 'big', 'small'] },
    shippingLabel: {
      $cond: {
        if: { $eq: ['$shipping.method', 'express'] },
        then: { $concat: ['EXP-', '$orderNumber'] },
        else: '$orderNumber'
      }
    },
    coupon: { $ifNull: ['$couponCode', 'none'] },
    statusRank: {
      $switch: {
        branches: [
          { case: { $eq: ['$status', 'pending'] }, then: 0 },
          { case: { $eq: ['$status', 'paid'] }, then: 1 },
          { case: { $eq: ['$status', 'shipped'] }, then: 2 },
          { case: { $eq: ['$status', 'delivered'] }, then: 3 },
          { case: { $eq: ['$status', 'cancelled'] }, then: -1 }
        ],
        default: null
      }
    },
    bucket: {
      $switch: {
        branches: [
          { case: { $lt: ['$payment.amount', 10] }, then: 'xs' },
          { case: { $lt: ['$payment.amount', 50] }, then: 's' },
          { case: { $lt: ['$payment.amount', 100] }, then: 'm' },
          { case: { $lt: ['$payment.amount', 500] }, then: 'l' }
        ],
        default: 'xl'
      }
    }
  })
  .$match({ coupon: { $ne: 'none' } })
  .toArray();
