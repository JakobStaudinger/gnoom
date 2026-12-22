// Arithmetic operators, including nested ones and Date arithmetic
import { aggregate } from '../../../src';
import { Order } from '../../schemas';

export const _pipeline = aggregate<Order>()
  .$addFields({
    net: { $subtract: ['$payment.amount', '$shipping.cost'] },
    tax: { $round: { $multiply: ['$payment.amount', 0.2] } },
    perItem: { $divide: ['$payment.amount', { $size: '$items' }] },
    shippingShare: {
      $multiply: [{ $divide: ['$shipping.cost', '$payment.amount'] }, 100]
    },
    dueAt: { $add: ['$createdAt', 1000 * 60 * 60 * 24 * 14] },
    absDelta: { $abs: { $subtract: ['$payment.amount', 100] } },
    log: { $ln: { $add: ['$payment.amount', 1] } },
    pow: { $pow: ['$shipping.cost', 2] },
    sqrt: { $sqrt: '$payment.amount' },
    mod: { $mod: ['$payment.amount', 7] },
    floorCeil: {
      $add: [{ $floor: '$shipping.cost' }, { $ceil: '$payment.amount' }]
    }
  })
  .$match({ net: { $gt: 0 }, tax: { $lt: 100 } })
  .toArray();
