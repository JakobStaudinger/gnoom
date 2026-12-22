import { aggregate } from '../../../src';
import { WideNested } from '../../schemas';

export const _pipeline = aggregate<WideNested>().toArray();
