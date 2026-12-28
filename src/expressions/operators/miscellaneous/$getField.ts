import { FunctionSignature } from '../../../types/evaluate';
import { Const } from '../../const';

export interface $getField {
  $getField: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [input: Const<{ field: string; input?: object }>];
  return: unknown;
}
