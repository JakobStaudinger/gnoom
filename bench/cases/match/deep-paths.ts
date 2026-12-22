// Dotted paths through nested objects and arrays of objects
import { aggregate } from '../../../src';
import { Order, Thread, Deep } from '../../schemas';

export const _order = aggregate<Order>()
  .$match({
    'shipping.address.city': 'Vienna',
    'shipping.address.country': { $in: ['AT', 'DE'] },
    'items.attributes.color': 'red',
    'items.attributes.size': { $in: ['M', 'L'] },
    'items.quantity': { $gte: 2 },
    'payment.paidAt': { $ne: null }
  })
  .toArray();

export const _thread = aggregate<Thread>()
  .$match({
    'posts.comments.reactions.kind': 'love',
    'posts.score': { $gt: 10 },
    'posts.comments.editedAt': { $exists: false }
  })
  .toArray();

export const _deep = aggregate<Deep>()
  .$match({
    'l1.l2.l3.l4.l5.l6.a': 'x',
    'l1.l2.l3.n': { $gt: 1 },
    'l1.l2.l3.l4.l5.l6.d': { $lt: new Date() }
  })
  .toArray();
