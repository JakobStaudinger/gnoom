import { FunctionSignature } from '../../../types/evaluate';

export interface $range {
  $range: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [start: number, end: number, step?: number];
  return: number[];
}
