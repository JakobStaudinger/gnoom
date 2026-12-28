import { FunctionSignature } from '../../../types/evaluate';

export interface $floor {
  $floor: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [x: number | null];
  return: this['parameters'][0];
}
