import { FunctionSignature } from '../../../types/evaluate';

export interface $not {
  $not: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [expression: boolean];
  return: boolean;
}
