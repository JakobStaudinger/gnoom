import { FunctionSignature } from '../../../types/evaluate';

export interface $isArray {
  $isArray: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [value: unknown];
  return: boolean;
}
