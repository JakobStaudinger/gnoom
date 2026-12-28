import { FunctionSignature } from '../../../types/evaluate';
import { Const } from '../../const';

export interface $dateFromString {
  $dateFromString: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [
    input: Const<{
      dateString: string;
      format?: string;
      timezone?: string;
      onError?: unknown;
      onNull?: unknown;
    }>
  ];
  return:
    | Date
    | this['parameters'][0]['onError']
    | this['parameters'][0]['onNull'];
}
