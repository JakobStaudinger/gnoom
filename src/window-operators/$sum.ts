import { FunctionSignature } from '../types/evaluate';

export interface $sum {
  $sum: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [value: number];
  return: this['parameters'][0];
}
