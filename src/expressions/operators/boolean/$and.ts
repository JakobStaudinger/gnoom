import { FunctionSignature } from '../../../types/evaluate';

export interface $and {
  $and: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [...expressions: boolean[]];
  return: boolean;
}
