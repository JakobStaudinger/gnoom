// Conditional pipeline construction with .with() (union of states)
import { aggregate } from '../../../src';
import { Order, Customer } from '../../schemas';

declare const includeCustomer: boolean;
declare const onlyPaid: boolean;

export const _pipeline = aggregate<Order>()
  .with((p) => (onlyPaid ? p.$match({ status: 'paid' }) : p))
  .with((p) => {
    if (includeCustomer) {
      return p
        .$lookup<Customer>()({
          from: 'customers',
          localField: 'customerId',
          foreignField: '_id',
          as: 'customer'
        })
        .$unwind('$customer')
        .$project({
          orderNumber: 1,
          createdAt: 1,
          customer: { name: '$customer.name', tier: '$customer.tier' }
        });
    }

    return p.$project({ orderNumber: 1, createdAt: 1, customerId: 1 });
  })
  .$sort({ createdAt: -1 })
  .$limit(20)
  .toArray();
