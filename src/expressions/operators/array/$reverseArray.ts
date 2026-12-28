import { FunctionSignature } from '../../../types/evaluate';

export interface $reverseArray {
  $reverseArray: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [array: unknown[]];
  return: this['parameters'][0][number][];
}
