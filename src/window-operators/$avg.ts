import { FunctionSignature } from '../types/evaluate';

export interface $avg {
  $avg: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [value: number];
  return: this['parameters'][0];
}
