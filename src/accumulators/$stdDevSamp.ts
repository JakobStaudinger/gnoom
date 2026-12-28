import { FunctionSignature } from '../types/evaluate';
import { Widen } from '../types/widen';

export interface $stdDevSamp {
  $stdDevSamp: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [value: number];
  return: Widen<this['parameters'][0]>;
}
