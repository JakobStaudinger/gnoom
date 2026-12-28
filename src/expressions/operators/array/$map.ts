import { FunctionSignature } from '../../../types/evaluate';
import { Const } from '../../const';

export interface $map {
  $map: Signature;
}

interface Signature extends FunctionSignature {
  // TODO: support `as` alias in `in` expression
  parameters: [input: Const<{ input: unknown[]; as?: string; in: unknown }>];
  return: this['parameters'][0]['in'][];
}
