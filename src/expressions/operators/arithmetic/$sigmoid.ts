import { FunctionSignature } from '../../../types/evaluate';
import { Const } from '../../const';

export interface $sigmoid {
  $sigmoid: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [input: Const<{ input: number | null; onNull?: unknown }>];
  return:
    | NonNullable<this['parameters'][0]['input']>
    | (null extends this['parameters'][0]['input']
        ? 'onNull' extends keyof this['parameters'][0]
          ? this['parameters'][0]['onNull']
          : null
        : never);
}
