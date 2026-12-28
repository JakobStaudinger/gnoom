import { FunctionSignature } from '../../../types/evaluate';

export interface $anyElementTrue {
  $anyElementTrue: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [values: unknown[]];
  return: boolean;
}
