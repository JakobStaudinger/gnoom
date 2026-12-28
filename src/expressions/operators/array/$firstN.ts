import { FunctionSignature } from '../../../types/evaluate';
import { Const } from '../../const';

export interface $firstN {
  $firstN: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [input: Const<{ input: unknown[]; n: number }>];
  return: this['parameters'][0]['input'][number][];
}
