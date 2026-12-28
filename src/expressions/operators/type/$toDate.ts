import { FunctionSignature } from '../../../types/evaluate';

export interface $toDate {
  $toDate: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [value: unknown];
  return: Date;
}
