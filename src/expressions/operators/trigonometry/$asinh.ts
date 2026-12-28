import { FunctionSignature } from '../../../types/evaluate';

export interface $asinh {
  $asinh: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [x: number];
  return: number;
}
