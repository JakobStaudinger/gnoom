// Baseline: the cheapest possible pipeline. Its cost is subtracted from every
// other case to obtain the "net" cost of the feature under test.
import { aggregate } from '../../../src';
import { Small } from '../../schemas';

export const _pipeline = aggregate<Small>().toArray();
