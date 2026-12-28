import { FunctionSignature } from '../types/evaluate';
import { Primitive } from '../types/primitive';
import { Widen } from '../types/widen';

export interface $min {
  $min: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [value: Primitive];
  return: Widen<this['parameters'][0]>;
}
