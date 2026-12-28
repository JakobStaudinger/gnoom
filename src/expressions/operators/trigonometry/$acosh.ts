import { FunctionSignature } from '../../../types/evaluate';

export interface $acosh {
  $acosh: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [x: number];
  return: number;
}
