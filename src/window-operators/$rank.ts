import { FunctionSignature } from '../types/evaluate';

export interface $rank {
  $rank: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [];
  return: number;
}
