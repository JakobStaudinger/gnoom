import { FunctionSignature } from '../types/evaluate';

export interface $stdDevSamp {
  $stdDevSamp: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [value: number];
  return: this['parameters'][0];
}
