import { FunctionSignature } from '../../../types/evaluate';

export interface $setIntersection {
  $setIntersection: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [x: unknown[], y: unknown[], ...values: unknown[][]];
  return: this['parameters'][number][number][];
}
