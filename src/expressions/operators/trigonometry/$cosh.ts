import { FunctionSignature } from '../../../types/evaluate';

export interface $cosh {
  $cosh: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [x: number];
  return: number;
}
