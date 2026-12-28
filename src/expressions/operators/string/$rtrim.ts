import { FunctionSignature } from '../../../types/evaluate';
import { Const } from '../../const';

export interface $rtrim {
  $rtrim: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [input: Const<{ input: string; chars?: string }>];
  return: string;
}
