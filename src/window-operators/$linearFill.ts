import { FunctionSignature } from '../types/evaluate';

export interface $linearFill {
  $linearFill: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [value: number];
  return: this['parameters'][0];
}
