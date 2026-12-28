import { FunctionSignature } from '../../../types/evaluate';

export interface $ceil {
  $ceil: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [x: number | null];
  return: this['parameters'][0];
}
