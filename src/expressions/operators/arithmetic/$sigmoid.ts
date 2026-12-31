import { FunctionSignature } from '../../../types/evaluate';
import { Nullable, PropagateNull } from '../../../types/nullable';

export interface $sigmoid {
  $sigmoid: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [input: Nullable<number>];
  return: this['arguments'] extends [infer I]
    ? PropagateNull<number, I>
    : never;
}
