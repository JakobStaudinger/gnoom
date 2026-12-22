// $unwind variants: shorthand, preserveNullAndEmptyArrays, includeArrayIndex, nested arrays
import { aggregate } from '../../../src';
import { Order, Thread } from '../../schemas';

export const _simple = aggregate<Order>()
  .$unwind('$items')
  .$match({ 'items.quantity': { $gt: 1 } })
  .toArray();

export const _options = aggregate<Order>()
  .$unwind({
    path: '$tags',
    preserveNullAndEmptyArrays: true,
    includeArrayIndex: 'tagIndex'
  })
  .$match({ tagIndex: 0 })
  .toArray();

export const _nested = aggregate<Thread>()
  .$unwind('$posts')
  .$unwind('$posts.comments')
  .$unwind('$posts.comments.reactions')
  .$group({
    _id: '$posts.comments.reactions.kind',
    count: { $sum: 1 },
    threads: { $addToSet: '$_id' }
  })
  .toArray();
