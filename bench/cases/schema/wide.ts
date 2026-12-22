import { aggregate } from '../../../src';
import { Wide } from '../../schemas';

export const _pipeline = aggregate<Wide>().toArray();
