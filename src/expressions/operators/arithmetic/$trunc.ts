import { FunctionSignature } from '../../../types/evaluate';
import { Nullable, PropagateNull } from '../../../types/nullable';

export interface $trunc {
  $trunc: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [x: Nullable<number>, digits?: Nullable<number>];
  return: PropagateNull<number, this['parameters']>;
}
