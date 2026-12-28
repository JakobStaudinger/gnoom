import { FunctionSignature } from '../../../types/evaluate';

export interface $toInt {
  $toInt: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [value: unknown];
  return: number;
}
