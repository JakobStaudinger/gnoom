import { FunctionSignature } from '../../../types/evaluate';
import { Nullable } from '../../../types/nullable';
import { Primitive } from '../../../types/primitive';

export interface $cmp {
  $cmp: Signature;
}

interface Signature extends FunctionSignature {
  arguments: [a: Nullable<Primitive>, b: Nullable<Primitive>];
  return: -1 | 0 | 1;
}
