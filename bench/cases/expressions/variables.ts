// $let, system variables and nested object expressions
// NOTE: variables declared in $let are not resolvable inside `in` yet.
import { aggregate } from '../../../src';
import { Order } from '../../schemas';

export const _pipeline = aggregate<Order>()
  .$addFields({
    computedAt: '$$NOW',
    root: '$$ROOT',
    totals: {
      $let: {
        vars: { gross: '$payment.amount', ship: '$shipping.cost' },
        in: { $subtract: ['$payment.amount', '$shipping.cost'] }
      }
    },
    summary: {
      number: '$orderNumber',
      city: '$shipping.address.city',
      amount: '$payment.amount',
      nested: { status: '$status', paid: '$payment.paidAt' }
    }
  })
  .toArray();
