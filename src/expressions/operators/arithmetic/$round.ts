import { FunctionSignature } from '../../../types/evaluate';
import { Nullable, PropagateNull } from '../../../types/nullable';

export interface $round {
  $round: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [x: Nullable<number>, places?: Nullable<number>];
  return: PropagateNull<number, this['parameters']>;
}
