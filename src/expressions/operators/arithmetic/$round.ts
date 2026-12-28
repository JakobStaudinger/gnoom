import { FunctionSignature } from '../../../types/evaluate';

export interface $round {
  $round: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [x: number | null];
  return: this['parameters'][0];
}
