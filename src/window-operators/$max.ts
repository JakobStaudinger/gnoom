import { FunctionSignature } from '../types/evaluate';
import { Primitive } from '../types/primitive';

export interface $max {
  $max: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [value: Primitive];
  return: this['parameters'][0];
}
