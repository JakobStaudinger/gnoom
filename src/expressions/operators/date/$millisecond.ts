import { FunctionSignature } from '../../../types/evaluate';
import { Const } from '../../const';

export interface $millisecond {
  $millisecond: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [date: Date | Const<{ date: Date; timezone?: string }>];
  return: number;
}
