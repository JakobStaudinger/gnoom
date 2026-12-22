// A "repository" module with many small, different pipelines in one file, as
// commonly found in services. Measures how well work is shared between pipelines.
import { aggregate } from '../../../src';
import { Customer, Order, Product, Review } from '../../schemas';

export const byStatus = aggregate<Order>()
  .$group({ _id: '$status', n: { $sum: 1 } })
  .toArray();
export const recent = aggregate<Order>()
  .$sort({ createdAt: -1 })
  .$limit(10)
  .toArray();
export const bigOrders = aggregate<Order>()
  .$match({ 'payment.amount': { $gt: 1000 } })
  .toArray();
export const revenueByChannel = aggregate<Order>()
  .$group({ _id: '$channel', revenue: { $sum: '$payment.amount' } })
  .toArray();
export const unshipped = aggregate<Order>()
  .$match({ status: 'paid', 'shipping.trackingNumber': null })
  .$project({ orderNumber: 1, createdAt: 1 })
  .toArray();
export const customersByTier = aggregate<Customer>()
  .$group({
    _id: '$tier',
    n: { $sum: 1 },
    ltv: { $avg: '$stats.lifetimeValue' }
  })
  .toArray();
export const newsletter = aggregate<Customer>()
  .$match({ 'preferences.newsletter': true })
  .$project({ email: 1, name: 1 })
  .toArray();
export const topCustomers = aggregate<Customer>()
  .$sort({ 'stats.lifetimeValue': -1 })
  .$limit(10)
  .toArray();
export const lowStock = aggregate<Product>()
  .$unwind('$stock')
  .$match({ 'stock.quantity': { $lt: 5 } })
  .toArray();
export const categories = aggregate<Product>()
  .$unwind('$categories')
  .$sortByCount('$categories')
  .toArray();
export const bestRated = aggregate<Product>()
  .$match({ 'ratings.count': { $gte: 10 } })
  .$sort({ 'ratings.average': -1 })
  .toArray();
export const reviewStats = aggregate<Review>()
  .$group({ _id: '$productId', avg: { $avg: '$rating' }, n: { $sum: 1 } })
  .toArray();
export const helpful = aggregate<Review>()
  .$match({ helpfulVotes: { $gt: 10 }, rating: { $in: [1, 5] } })
  .toArray();
export const reviewsWithProduct = aggregate<Review>()
  .$lookup<Product>()({
    from: 'products',
    localField: 'productId',
    foreignField: '_id',
    as: 'p'
  })
  .$unwind('$p')
  .$project({ title: 1, product: '$p.name' })
  .toArray();
export const ordersPerDay = aggregate<Order>()
  .$group({
    _id: { $dateToString: { date: '$createdAt', format: '%Y-%m-%d' } },
    n: { $sum: 1 }
  })
  .toArray();
