import { FunctionSignature } from '../../../types/evaluate';

export interface $toDouble {
  $toDouble: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [value: unknown];
  return: number;
}
