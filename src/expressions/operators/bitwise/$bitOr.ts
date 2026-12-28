import { FunctionSignature } from '../../../types/evaluate';

export interface $bitOr {
  $bitOr: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [...number: number[]];
  return: number;
}
