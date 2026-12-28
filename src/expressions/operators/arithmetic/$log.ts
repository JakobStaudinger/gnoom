import { FunctionSignature } from '../../../types/evaluate';
import { Nullable, PropagateNull } from '../../../types/nullable';

export interface $log {
  $log: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [x: Nullable<number>, base: Nullable<number>];
  return: PropagateNull<number, this['parameters']>;
}
