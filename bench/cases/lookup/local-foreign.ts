// $lookup with localField / foreignField
import { aggregate } from '../../../src';
import { Order, Customer, Product } from '../../schemas';

export const _customer = aggregate<Order>()
  .$lookup<Customer>()({
    from: 'customers',
    localField: 'customerId',
    foreignField: '_id',
    as: 'customer'
  })
  .$unwind('$customer')
  .$match({ 'customer.tier': 'gold' })
  .toArray();

export const _products = aggregate<Order>()
  .$lookup<Product>()({
    from: 'products',
    localField: 'items.productId',
    foreignField: '_id',
    as: 'products'
  })
  .$addFields({ productCount: { $size: '$products' } })
  .toArray();
