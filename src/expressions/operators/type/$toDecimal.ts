import { FunctionSignature } from '../../../types/evaluate';

export interface $toDecimal {
  $toDecimal: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [value: unknown];
  return: number;
}
