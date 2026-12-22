// Error path: unknown fields / paths and wrong value types
import { aggregate } from '../../../src';
import { Order } from '../../schemas';

aggregate<Order>()
  // @ts-expect-error unknown field
  .$match({ doesNotExist: 1 })
  .toArray();

aggregate<Order>()
  // @ts-expect-error wrong value type
  .$match({ 'payment.amount': 'abc' })
  .toArray();

aggregate<Order>()
  // @ts-expect-error unknown nested path
  .$match({ 'shipping.address.planet': 'Mars' })
  .toArray();

aggregate<Order>()
  .$addFields({ x: '$shipping.address.planet' })
  // @ts-expect-error unknown path in expression
  .toArray();
