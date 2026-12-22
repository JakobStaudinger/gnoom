// Manual type refinement helpers (custom stages + addToType/removeFromType/modifyType)
import { aggregate } from '../../../src';
import { Order } from '../../schemas';

export const _pipeline = aggregate<Order>()
  .custom({ $myStage: {} })
  .addToType<{ score: number; labels: string[] }>()
  .$match({ score: { $gt: 3 }, labels: 'x' })
  .removeFromType<'items' | 'shipping'>()
  .modifyType((o) => ({ order: o, computed: { at: new Date(), n: 1 } }))
  .$match({ 'order.status': 'paid', 'computed.n': { $gt: 0 } })
  .toArray();
