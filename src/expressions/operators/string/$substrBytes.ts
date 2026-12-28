import { FunctionSignature } from '../../../types/evaluate';

export interface $substrBytes {
  $substrBytes: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [input: string, start: number, length: number];
  return: string;
}
