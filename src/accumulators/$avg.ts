import { FunctionSignature } from '../types/evaluate';
import { Widen } from '../types/widen';

export interface $avg {
  $avg: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [value: number];
  return: Widen<this['parameters'][0]>;
}
