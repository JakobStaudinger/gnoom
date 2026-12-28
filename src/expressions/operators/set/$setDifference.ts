import { FunctionSignature } from '../../../types/evaluate';

export interface $setDifference {
  $setDifference: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [x: unknown[], y: unknown[]];
  return: this['parameters'][0][number][];
}
