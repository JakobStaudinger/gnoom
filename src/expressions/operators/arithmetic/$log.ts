import { FunctionSignature } from '../../../types/evaluate';

export interface $log {
  $log: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [x: number | null, base: number | null];
  return: this['parameters'][0];
}
