import { FunctionSignature } from '../types/evaluate';
import { Primitive } from '../types/primitive';

export interface $min {
  $min: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [value: Primitive];
  return: this['parameters'][0];
}
