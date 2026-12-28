import { FunctionSignature } from '../../../types/evaluate';

export interface $log10 {
  $log10: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [x: number | null];
  return: this['parameters'][0];
}
