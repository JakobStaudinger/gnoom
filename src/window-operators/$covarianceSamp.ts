import { FunctionSignature } from '../types/evaluate';

export interface $covarianceSamp {
  $covarianceSamp: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [x: number, y: number];
  return: number;
}
