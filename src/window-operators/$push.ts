import { FunctionSignature } from '../types/evaluate';

export interface $push {
  $push: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [value: unknown];
  return: this['parameters'][0][];
}
