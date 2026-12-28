import { FunctionSignature } from '../../../types/evaluate';

export interface $substrCP {
  $substrCP: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [input: string, start: number, length: number];
  return: string;
}
