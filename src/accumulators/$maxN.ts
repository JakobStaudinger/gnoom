import { Const } from '../expressions/const';
import { FunctionSignature } from '../types/evaluate';
import { Primitive } from '../types/primitive';
import { Widen } from '../types/widen';

export interface $maxN {
  $maxN: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [input: Const<{ input: Primitive; n: number }>];
  return: Widen<this['parameters'][0]['input']>[];
}
