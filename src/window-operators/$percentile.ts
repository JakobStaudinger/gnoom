import { Const } from '../expressions/const';
import { FunctionSignature } from '../types/evaluate';

export interface $percentile {
  $percentile: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [
    input: Const<{
      input: number;
      p: number[];
      method: Const<'approximate'>;
    }>
  ];
  return: this['parameters'][0]['input'][];
}
