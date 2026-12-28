import { FunctionSignature } from '../../../types/evaluate';
import { Const } from '../../const';

export interface $filter {
  $filter: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [
    input: Const<{
      input: unknown[];
      as?: Const<string>;
      cond: boolean;
      limit?: number;
    }>
  ];
  return: this['parameters'][0]['input'][number][];
}
