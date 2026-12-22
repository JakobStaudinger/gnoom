// $unionWith combining two collections with different schemas
import { aggregate } from '../../../src';
import { Order, Review } from '../../schemas';

export const _pipeline = aggregate<Order>()
  .$project({ customerId: 1, createdAt: 1, amount: '$payment.amount' })
  .$unionWith<Review>()({
    coll: 'reviews',
    pipeline: (p) => p.$project({ customerId: 1, createdAt: 1, rating: 1 })
  })
  .$sort({ createdAt: -1 })
  .$limit(100)
  .toArray();
