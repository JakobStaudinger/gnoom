import { FunctionSignature } from '../../../types/evaluate';
import { Nullable } from '../../../types/nullable';
import { Primitive } from '../../../types/primitive';

export interface $lt {
  $lt: Signature;
}

interface Signature extends FunctionSignature {
  arguments: [a: Nullable<Primitive>, b: Nullable<Primitive>];
  return: boolean;
}
