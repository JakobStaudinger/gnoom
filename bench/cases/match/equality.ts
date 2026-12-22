// Plain equality matches on top-level fields of a small schema
import { aggregate } from '../../../src';
import { Small } from '../../schemas';

export const _a = aggregate<Small>().$match({ name: 'gnoom' }).toArray();
export const _b = aggregate<Small>()
  .$match({ active: true, count: 3 })
  .toArray();
export const _c = aggregate<Small>()
  .$match({ name: 'a' })
  .$match({ count: 1 })
  .$match({ active: false })
  .toArray();
