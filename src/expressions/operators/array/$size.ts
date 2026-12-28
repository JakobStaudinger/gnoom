import { FunctionSignature } from '../../../types/evaluate';

export interface $size {
  $size: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [array: unknown[]];
  return: number;
}
