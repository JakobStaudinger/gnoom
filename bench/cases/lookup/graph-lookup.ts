// $graphLookup for recursive hierarchies
import { aggregate } from '../../../src';
import { Employee } from '../../schemas';

export const _pipeline = aggregate<Employee>()
  .$graphLookup<Employee>()({
    from: 'employees',
    startWith: '$managerId',
    connectFromField: 'managerId',
    connectToField: '_id',
    as: 'chain',
    depthField: 'level',
    maxDepth: 5
  })
  .$addFields({ chainLength: { $size: '$chain' } })
  .$project({ name: 1, title: 1, chain: 1, chainLength: 1 })
  .toArray();
