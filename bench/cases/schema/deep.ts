import { aggregate } from '../../../src';
import { Deep } from '../../schemas';

export const _pipeline = aggregate<Deep>().toArray();
