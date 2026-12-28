import { FunctionSignature } from '../../../types/evaluate';
import { Nullable, PropagateNull } from '../../../types/nullable';

export interface $pow {
  $pow: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [x: Nullable<number>, exponent: Nullable<number>];
  return: PropagateNull<number, this['parameters']>;
}
