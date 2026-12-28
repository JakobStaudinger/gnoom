import { FunctionSignature } from '../types/evaluate';

export interface $last {
  $last: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [value: unknown];
  return: this['parameters'][0];
}
