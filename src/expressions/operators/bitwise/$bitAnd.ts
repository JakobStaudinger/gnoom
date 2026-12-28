import { FunctionSignature } from '../../../types/evaluate';

export interface $bitAnd {
  $bitAnd: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [...numbers: number[]];
  return: number;
}
