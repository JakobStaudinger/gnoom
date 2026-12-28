import { FunctionSignature } from '../../../types/evaluate';

export interface $cos {
  $cos: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [x: number];
  return: number;
}
