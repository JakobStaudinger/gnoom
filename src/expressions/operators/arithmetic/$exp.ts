import { FunctionSignature } from '../../../types/evaluate';

export interface $exp {
  $exp: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [x: number | null];
  return: this['parameters'][0];
}
