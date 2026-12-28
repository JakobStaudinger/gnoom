import { FunctionSignature } from '../../../types/evaluate';
import { Nullable, PropagateNull } from '../../../types/nullable';

export interface $add {
  $add: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [
    x: Nullable<number | Date>,
    y: Nullable<number>,
    ...others: Nullable<number>[]
  ];
  return: PropagateNull<
    NonNullable<this['parameters'][0]> extends number ? number : Date,
    this['parameters']
  >;
}
