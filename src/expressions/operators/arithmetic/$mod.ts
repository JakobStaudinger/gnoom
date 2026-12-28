import { FunctionSignature } from '../../../types/evaluate';

export interface $mod {
  $mod: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [dividend: number, divisor: number];
  return: number;
}
