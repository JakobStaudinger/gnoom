import { FunctionSignature } from '../../../types/evaluate';
import { Nullable, PropagateNull } from '../../../types/nullable';

export interface $floor {
  $floor: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [x: Nullable<number>];
  return: PropagateNull<number, this['parameters']>;
}
