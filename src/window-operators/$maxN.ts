import { Const } from '../expressions/const';
import { FunctionSignature } from '../types/evaluate';
import { Primitive } from '../types/primitive';

export interface $maxN {
  $maxN: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [input: Const<{ input: Primitive; n: number }>];
  return: this['parameters'][0]['input'][];
}
