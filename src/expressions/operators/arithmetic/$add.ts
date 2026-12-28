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
  return: this['arguments'] extends [infer X, ...infer _Rest]
    ? PropagateNull<NonNullable<X>, this['arguments']>
    : never;
}
