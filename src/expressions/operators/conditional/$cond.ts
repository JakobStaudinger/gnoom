import { FunctionSignature } from '../../../types/evaluate';
import { Const } from '../../const';

export interface $cond {
  $cond: Signature;
}

interface Signature extends FunctionSignature {
  parameters:
    | [input: Const<{ if: boolean; then: unknown; else: unknown }>]
    | [_if: boolean, _then: unknown, _else: unknown];
  return: this['parameters'][0] extends boolean
    ? this['parameters'][1] | this['parameters'][2]
    : this['parameters'][0] extends Const<{ then: infer T; else: infer E }>
      ? T | E
      : never;
}
