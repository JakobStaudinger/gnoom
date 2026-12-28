import { FunctionSignature } from '../../../types/evaluate';

export interface $bitXor {
  $bitXor: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [...numbers: number[]];
  return: number;
}
