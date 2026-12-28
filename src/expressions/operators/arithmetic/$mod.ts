import { FunctionSignature } from '../../../types/evaluate';
import { Nullable, PropagateNull } from '../../../types/nullable';

export interface $mod {
  $mod: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [dividend: Nullable<number>, divisor: Nullable<number>];
  return: PropagateNull<number, this['parameters']>;
}
