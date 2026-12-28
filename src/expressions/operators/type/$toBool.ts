import { FunctionSignature } from '../../../types/evaluate';

export interface $toBool {
  $toBool: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [value: unknown];
  return: boolean;
}
