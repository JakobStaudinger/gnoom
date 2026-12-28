import { FunctionSignature } from '../types/evaluate';
import { Widen } from '../types/widen';

export interface $sum {
  $sum: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [value: number];
  return: Widen<this['parameters'][0]>;
}
