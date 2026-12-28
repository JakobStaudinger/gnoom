import { FunctionSignature } from '../../../types/evaluate';

export interface $trunc {
  $trunc: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [x: number | null, digits: number];
  return: this['parameters'][0];
}
