// $match against a flat schema with 60 fields
import { aggregate } from '../../../src';
import { Wide } from '../../schemas';

export const _pipeline = aggregate<Wide>()
  .$match({
    s01: 'a',
    n05: { $gt: 1 },
    b03: true,
    d02: { $lt: new Date() },
    o04: { $ne: null },
    e01: { $in: ['a', 'b'] },
    a01: 'x'
  })
  .$match({ $or: [{ s10: 'x' }, { n10: 3 }, { e03: 5 }] })
  .toArray();
