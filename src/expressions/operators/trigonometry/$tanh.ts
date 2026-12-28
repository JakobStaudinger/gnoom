import { FunctionSignature } from '../../../types/evaluate';

export interface $tanh {
  $tanh: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [x: number];
  return: number;
}
