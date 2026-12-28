import { FunctionSignature } from '../../../types/evaluate';

export interface $pow {
  $pow: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [x: number | null, exponent: number | null];
  return: this['parameters'][0];
}
