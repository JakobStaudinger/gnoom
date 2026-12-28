import { FunctionSignature } from '../../../types/evaluate';

export interface $radiansToDegrees {
  $radiansToDegrees: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [x: number];
  return: number;
}
