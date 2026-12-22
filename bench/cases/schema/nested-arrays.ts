import { aggregate } from '../../../src';
import { Thread } from '../../schemas';

export const _pipeline = aggregate<Thread>().toArray();
