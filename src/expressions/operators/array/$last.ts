import { FunctionSignature } from '../../../types/evaluate';
import { Last } from '../../../types/recursion';

export interface $last {
  $last: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [input: unknown[]];
  return: Last<this['parameters'][0]>;
}
