import { FunctionSignature } from '../../../types/evaluate';

export interface $atan {
  $atan: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [x: number];
  return: number;
}
