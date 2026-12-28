import { FunctionSignature } from '../../../types/evaluate';

export interface $or {
  $or: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [...expressions: boolean[]];
  return: boolean;
}
