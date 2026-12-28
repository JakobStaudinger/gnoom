import { FunctionSignature } from '../../../types/evaluate';
import { Nullable, PropagateNull } from '../../../types/nullable';

export interface $log10 {
  $log10: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [x: Nullable<number>];
  return: PropagateNull<number, this['parameters']>;
}
