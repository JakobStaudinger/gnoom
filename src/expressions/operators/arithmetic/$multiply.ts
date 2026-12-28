import { FunctionSignature } from '../../../types/evaluate';
import { Nullable, PropagateNull } from '../../../types/nullable';

export interface $multiply {
  $multiply: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [
    x: Nullable<number>,
    y: Nullable<number>,
    ...others: Nullable<number>[]
  ];
  return: PropagateNull<number, this['parameters']>;
}
