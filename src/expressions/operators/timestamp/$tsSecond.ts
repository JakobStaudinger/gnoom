import { Timestamp } from 'mongodb';
import { FunctionSignature } from '../../../types/evaluate';

export interface $tsSecond {
  $tsSecond: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [timestamp: Timestamp];
  return: number;
}
