import { FunctionSignature } from '../../../types/evaluate';

export interface $strLenCP {
  $strLenCP: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [input: string];
  return: number;
}
