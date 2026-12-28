import { FunctionSignature } from '../../../types/evaluate';
import { Const } from '../../const';

export interface $dateToString {
  $dateToString: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [
    input: Const<{
      date: Date | null;
      format?: string;
      timezone?: string;
      onNull?: unknown;
    }>
  ];
  return:
    | string
    | ('onNull' extends keyof this['parameters'][0]
        ? this['parameters'][0]['onNull']
        : null);
}
