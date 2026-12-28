import { FunctionSignature } from '../../../types/evaluate';

export interface $in {
  $in: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [needle: unknown, haystack: unknown[]];
  return: boolean;
}
