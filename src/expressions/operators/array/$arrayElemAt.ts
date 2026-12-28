import { FunctionSignature } from '../../../types/evaluate';

export interface $arrayElemAt {
  $arrayElemAt: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [array: unknown[], index: number];
  return: this['parameters'][0][number];
}
