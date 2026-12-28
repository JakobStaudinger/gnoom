import { FunctionSignature } from '../../../types/evaluate';
import { Nullable, PropagateNull, ApplyOnNull } from '../../../types/nullable';
import { Const } from '../../const';

export interface $sigmoid {
  $sigmoid: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [input: Const<{ input: Nullable<number>; onNull?: unknown }>];
  return: ApplyOnNull<
    PropagateNull<number, this['parameters'][0]['input']>,
    this['parameters'][0]
  >;
}
