import { FunctionSignature } from '../../../types/evaluate';

export interface $split {
  $split: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [input: string, delimeter: string];
  return: string[];
}
