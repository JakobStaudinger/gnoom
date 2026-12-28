import { FunctionSignature } from '../../../types/evaluate';

export interface $substr {
  $substr: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [input: string, start: number, length: number];
  return: string;
}
