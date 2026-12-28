import { FunctionSignature } from '../../../types/evaluate';

export interface $slice {
  $slice: Signature;
}

interface Signature extends FunctionSignature {
  parameters:
    | [array: unknown[], n: number]
    | [array: unknown[], position: number, n: number];
  return: this['parameters'][0][number][];
}
