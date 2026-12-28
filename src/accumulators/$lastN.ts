import { Const } from '../expressions/const';
import { FunctionSignature } from '../types/evaluate';

export interface $lastN {
  $lastN: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [value: Const<{ input: unknown; n: number }>];
  return: this['parameters'][0]['input'][];
}
