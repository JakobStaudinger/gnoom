import { FunctionSignature } from '../../../types/evaluate';
import { Nullable, PropagateNull } from '../../../types/nullable';

export interface $subtract {
  $subtract: Signature;
}

interface Signature extends FunctionSignature {
  parameters:
    | [x: Nullable<number | Date>, y: Nullable<number>]
    | [x: Nullable<Date>, y: Nullable<Date>];
  return: PropagateNull<
    NonNullable<this['parameters'][0]> extends Date
      ? NonNullable<this['parameters'][1]> extends Date
        ? number
        : Date
      : number,
    this['parameters']
  >;
}
