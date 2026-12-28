import { FunctionSignature } from '../../../types/evaluate';

export interface $toLong {
  $toLong: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [value: unknown];
  return: number;
}
