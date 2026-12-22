// A long pipeline (30+ stages) where the document type grows and changes in
// every stage. Stresses the cost of carrying state through the chain.
import { aggregate } from '../../../src';
import { Order } from '../../schemas';

export const _pipeline = aggregate<Order>()
  .$match({ status: 'paid' })
  .$addFields({ f01: { $size: '$items' } })
  .$addFields({ f02: { $add: ['$f01', 1] } })
  .$match({ f02: { $gt: 1 } })
  .$addFields({ f03: { $multiply: ['$f02', '$payment.amount'] } })
  .$addFields({ f04: { $concat: ['$orderNumber', '-', '$channel'] } })
  .$match({ f04: { $ne: '' } })
  .$addFields({ f05: { $toUpper: '$f04' } })
  .$addFields({ f06: { $year: '$createdAt' } })
  .$addFields({ f07: { $cond: [{ $gt: ['$f03', 100] }, 'high', 'low'] } })
  .$match({ f06: { $gte: 2020 } })
  .$addFields({ f08: { $subtract: ['$f03', '$shipping.cost'] } })
  .$addFields({ f09: { $ifNull: ['$couponCode', 'none'] } })
  .$unset('notes')
  .$addFields({ f10: { $size: '$tags' } })
  .$addFields({ f11: { $add: ['$f10', '$f01'] } })
  .$match({ f11: { $lt: 100 } })
  .$addFields({ f12: { $divide: ['$f08', '$f11'] } })
  .$addFields({ f13: { $round: '$f12' } })
  .$addFields({ f14: { $strLenCP: '$f05' } })
  .$match({ f14: { $gt: 0 } })
  .$addFields({ f15: { $and: [{ $gt: ['$f13', 0] }, { $lt: ['$f14', 50] }] } })
  .$project({ items: 0, shipping: 0 })
  .$addFields({ f16: { $abs: '$f13' } })
  .$addFields({ f17: { $max: ['$f16', '$f02'] } })
  .$match({ f15: true })
  .$addFields({ f18: { $toLower: '$f09' } })
  .$addFields({ f19: { $month: '$createdAt' } })
  .$addFields({ f20: { $add: ['$f19', '$f06'] } })
  .$sort({ f20: -1 })
  .$group({
    _id: '$f07',
    total: { $sum: '$f17' },
    count: { $sum: 1 },
    maxF20: { $max: '$f20' }
  })
  .$addFields({ avg: { $divide: ['$total', '$count'] } })
  .$match({ count: { $gt: 1 } })
  .toArray();
