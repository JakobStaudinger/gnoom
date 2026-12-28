import { FunctionSignature } from '../../../types/evaluate';

export interface $toUpper {
  $toUpper: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [input: string];
  return: string;
}
