import { FunctionSignature } from '../../../types/evaluate';
import { Nullable, PropagateNull } from '../../../types/nullable';

export interface $divide {
  $divide: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [dividend: Nullable<number>, divisor: Nullable<number>];
  return: PropagateNull<number, this['parameters']>;
}
