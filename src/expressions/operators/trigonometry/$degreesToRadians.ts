import { FunctionSignature } from '../../../types/evaluate';

export interface $degreesToRadians {
  $degreesToRadians: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [x: number];
  return: number;
}
