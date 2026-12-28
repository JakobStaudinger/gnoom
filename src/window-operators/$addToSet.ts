import { FunctionSignature } from '../types/evaluate';

export interface $addToSet {
  $addToSet: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [value: unknown];
  return: this['parameters'][0][];
}
