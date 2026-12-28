import { FunctionSignature } from '../../../types/evaluate';
import { Nullable, PropagateNull, ApplyOnNull } from '../../../types/nullable';
import { Const } from '../../const';

export interface $sigmoid {
  $sigmoid: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [input: Const<{ input: Nullable<number>; onNull?: unknown }>];
  return: this['arguments'] extends [{ input: infer I }]
    ? ApplyOnNull<PropagateNull<number, I>, this['arguments'][0]>
    : never;
}
