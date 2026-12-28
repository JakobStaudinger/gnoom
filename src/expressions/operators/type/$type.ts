import { FunctionSignature } from '../../../types/evaluate';
import { TypeIdentifier } from './types';

export interface $type {
  $type: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [value: unknown];
  return: TypeIdentifier;
}
