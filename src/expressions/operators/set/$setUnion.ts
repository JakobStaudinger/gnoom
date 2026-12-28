import { FunctionSignature } from '../../../types/evaluate';

export interface $setUnion {
  $setUnion: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [x: unknown[], y: unknown[], ...values: unknown[][]];
  return: this['parameters'][number][number][];
}
