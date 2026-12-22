// Realistic end-to-end reporting pipeline (~15 stages)
import { aggregate } from '../../../src';
import { Customer, Order, Product } from '../../schemas';

export const _pipeline = aggregate<Order>()
  .$match({
    status: { $in: ['paid', 'shipped', 'delivered'] },
    createdAt: { $gte: new Date('2025-01-01'), $lt: new Date('2026-01-01') }
  })
  .$unwind('$items')
  .$lookup<Product>()({
    from: 'products',
    localField: 'items.productId',
    foreignField: '_id',
    as: 'product'
  })
  .$unwind('$product')
  .$addFields({
    lineTotal: { $multiply: ['$items.quantity', '$items.unitPrice'] },
    month: { $month: '$createdAt' },
    category: '$product.category'
  })
  .$group({
    _id: { customer: '$customerId', month: '$month', category: '$category' },
    revenue: { $sum: '$lineTotal' },
    units: { $sum: '$items.quantity' },
    orders: { $addToSet: '$_id' }
  })
  .$addFields({ orderCount: { $size: '$orders' } })
  .$lookup<Customer>()({
    from: 'customers',
    localField: '_id.customer',
    foreignField: '_id',
    as: 'customer'
  })
  .$unwind('$customer')
  .$match({ 'customer.tier': { $in: ['gold', 'platinum'] } })
  .$project({
    _id: 0,
    customer: '$customer.name',
    tier: '$customer.tier',
    month: '$_id.month',
    category: '$_id.category',
    revenue: 1,
    units: 1,
    orderCount: 1,
    avgOrderValue: { $divide: ['$revenue', '$orderCount'] }
  })
  .$sort({ revenue: -1 })
  .$limit(100)
  .toArray();
