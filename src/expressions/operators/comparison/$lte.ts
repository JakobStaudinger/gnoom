import { FunctionSignature } from '../../../types/evaluate';
import { Nullable } from '../../../types/nullable';
import { Primitive } from '../../../types/primitive';

export interface $lte {
  $lte: Signature;
}

interface Signature extends FunctionSignature {
  arguments: [a: Nullable<Primitive>, b: Nullable<Primitive>];
  return: boolean;
}
