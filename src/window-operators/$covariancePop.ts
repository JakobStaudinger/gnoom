import { FunctionSignature } from '../types/evaluate';

export interface $covariancePop {
  $covariancePop: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [x: number, y: number];
  return: number;
}
