import { FunctionSignature } from '../../../types/evaluate';

export interface $isNumber {
  $isNumber: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [value: unknown | number];
  return: boolean;
}
