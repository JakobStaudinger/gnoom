import { FunctionSignature } from '../../../types/evaluate';

export interface $toHashedIndexKey {
  $toHashedIndexKey: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [val: unknown];
  return: number;
}
