import { FunctionSignature } from '../../../types/evaluate';

export interface $bitNot {
  $bitNot: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [x: number];
  return: number;
}
