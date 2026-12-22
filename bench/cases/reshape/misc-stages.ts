// The "cheap" stages: $sort, $skip, $limit, $unset, $count, $sortByCount, $sample, $set
import { aggregate } from '../../../src';
import { Order } from '../../schemas';

export const _paging = aggregate<Order>()
  .$sort({ createdAt: -1, 'payment.amount': 1 })
  .$skip(20)
  .$limit(10)
  .toArray();

export const _unset = aggregate<Order>()
  .$unset(['notes', 'couponCode'])
  .$unset('tags')
  .toArray();

export const _count = aggregate<Order>()
  .$match({ status: 'paid' })
  .$count('paidOrders')
  .toArray();

export const _sortByCount = aggregate<Order>()
  .$unwind('$tags')
  .$sortByCount('$tags')
  .toArray();

export const _sample = aggregate<Order>()
  .$sample({ size: 100 })
  .$set({ sampled: true })
  .toArray();
