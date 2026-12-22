// $elemMatch on arrays of objects and primitives
import { aggregate } from '../../../src';
import { Order, Customer } from '../../schemas';

export const _items = aggregate<Order>()
  .$match({
    items: {
      $elemMatch: {
        quantity: { $gte: 2 },
        unitPrice: { $lt: 50 },
        'attributes.color': 'blue'
      }
    }
  })
  .toArray();

export const _addresses = aggregate<Customer>()
  .$match({
    addresses: {
      $elemMatch: { isDefault: true, country: { $in: ['AT', 'CH'] } }
    },
    'preferences.categories': { $elemMatch: { $eq: 'books' } }
  })
  .toArray();
