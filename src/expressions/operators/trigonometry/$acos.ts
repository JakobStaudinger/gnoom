import { FunctionSignature } from '../../../types/evaluate';

export interface $acos {
  $acos: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [x: number];
  return: number;
}
