import { FunctionSignature } from '../../../types/evaluate';

export interface $allElementsTrue {
  $allElementsTrue: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [values: unknown[]];
  return: boolean;
}
