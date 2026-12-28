import { FunctionSignature } from '../../../types/evaluate';
import { Const } from '../../const';

export interface $lastN {
  $lastN: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [input: Const<{ input: unknown[]; n: number }>];
  return: this['parameters'][0]['input'][number][];
}
