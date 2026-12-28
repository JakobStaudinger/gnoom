import { FunctionSignature } from '../../../types/evaluate';

export interface $atanh {
  $atanh: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [x: number];
  return: number;
}
