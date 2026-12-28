import { FunctionSignature } from '../../../types/evaluate';

export interface $sin {
  $sin: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [x: number];
  return: number;
}
