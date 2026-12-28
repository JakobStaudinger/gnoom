import { FunctionSignature } from '../../../types/evaluate';

export interface $sinh {
  $sinh: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [x: number];
  return: number;
}
