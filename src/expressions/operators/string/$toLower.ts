import { FunctionSignature } from '../../../types/evaluate';

export interface $toLower {
  $toLower: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [input: string];
  return: string;
}
