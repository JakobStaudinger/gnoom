// Cost of instantiating an aggregate for a realistic schema and validating it.
import { aggregate } from '../../../src';
import { Order } from '../../schemas';

export const _pipeline = aggregate<Order>().toArray();
