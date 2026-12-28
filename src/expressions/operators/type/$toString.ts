import { FunctionSignature } from '../../../types/evaluate';

export interface $toString {
  $toString: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [value: unknown];
  return: string;
}
