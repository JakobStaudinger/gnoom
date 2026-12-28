import { FunctionSignature } from '../../../types/evaluate';

export interface $divide {
  $divide: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [dividend: number, divisor: number];
  return: this['parameters'][0];
}
