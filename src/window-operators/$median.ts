import { Const } from '../expressions/const';
import { FunctionSignature } from '../types/evaluate';

export interface $median {
  $median: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [input: Const<{ input: number; method: Const<'approximate'> }>];
  return: this['parameters'][0]['input'];
}
