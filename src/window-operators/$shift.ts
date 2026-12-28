import { Const } from '../expressions/const';
import { FunctionSignature } from '../types/evaluate';

export interface $shift {
  $shift: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [
    input: Const<{
      output: unknown;
      by: Const<number>;
      default?: unknown;
    }>
  ];
  return: this['parameters'][0]['output'] | this['parameters'][0]['default'];
}
