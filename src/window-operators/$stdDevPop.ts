import { FunctionSignature } from '../types/evaluate';

export interface $stdDevPop {
  $stdDevPop: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [value: number];
  return: this['parameters'][0];
}
