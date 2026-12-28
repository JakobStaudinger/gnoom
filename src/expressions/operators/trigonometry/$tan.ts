import { FunctionSignature } from '../../../types/evaluate';

export interface $tan {
  $tan: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [x: number];
  return: number;
}
