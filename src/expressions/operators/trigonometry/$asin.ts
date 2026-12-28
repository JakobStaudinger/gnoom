import { FunctionSignature } from '../../../types/evaluate';

export interface $asin {
  $asin: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [x: number];
  return: number;
}
