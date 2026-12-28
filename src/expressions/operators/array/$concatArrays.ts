import { FunctionSignature } from '../../../types/evaluate';

export interface $concatArrays {
  $concatArrays: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [array1: unknown[], array2: unknown[], ...arrays: unknown[][]];
  return: this['parameters'][number][number][];
}
