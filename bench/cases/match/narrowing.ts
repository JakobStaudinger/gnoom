// $match is used to narrow the document type; later stages consume the narrowed type
import { aggregate } from '../../../src';
import { Order } from '../../schemas';

export const _pipeline = aggregate<Order>()
  .$match({ status: { $in: ['paid', 'shipped'] } })
  .$match({ couponCode: { $ne: null }, notes: { $type: 'string' } })
  .$match({ $or: [{ channel: 'web' }, { channel: 'app' }] })
  .$addFields({
    couponUpper: { $toUpper: '$couponCode' },
    notesLength: { $strLenCP: '$notes' }
  })
  .$match({ status: { $eq: 'paid' } })
  .toArray();
