import { FunctionSignature } from '../../../types/evaluate';

export interface $bsonSize {
  $bsonSize: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [value: unknown];
  return: number;
}
