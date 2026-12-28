import { FunctionSignature } from '../types/evaluate';

export interface $first {
  $first: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [value: unknown];
  return: this['parameters'][0];
}
