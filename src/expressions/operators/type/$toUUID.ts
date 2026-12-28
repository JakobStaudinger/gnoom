import { UUID } from 'mongodb';
import { FunctionSignature } from '../../../types/evaluate';

export interface $toUUID {
  $toUUID: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [value: unknown];
  return: UUID;
}
