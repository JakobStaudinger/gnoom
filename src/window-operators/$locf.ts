import { FunctionSignature } from '../types/evaluate';

export interface $locf {
  $locf: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [value: unknown];
  return: this['parameters'][0];
}
