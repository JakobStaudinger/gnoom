import { FunctionSignature } from '../../../types/evaluate';

export interface $binarySize {
  $binarySize: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [value: unknown];
  return: number;
}
