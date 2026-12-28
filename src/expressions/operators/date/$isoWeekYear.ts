import { FunctionSignature } from '../../../types/evaluate';
import { Const } from '../../const';

export interface $isoWeekYear {
  $isoWeekYear: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [date: Date | Const<{ date: Date; timezone?: string }>];
  return: number;
}
