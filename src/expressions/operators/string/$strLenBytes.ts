import { FunctionSignature } from '../../../types/evaluate';

export interface $strLenBytes {
  $strLenBytes: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [input: string];
  return: number;
}
