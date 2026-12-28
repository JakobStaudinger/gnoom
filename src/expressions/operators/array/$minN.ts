import { FunctionSignature } from '../../../types/evaluate';
import { Const } from '../../const';

export interface $minN {
  $minN: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [input: Const<{ input: unknown[]; n: number }>];
  return: this['parameters'][0]['input'][number][];
}
