import { FunctionSignature } from '../../../types/evaluate';
import { Nullable } from '../../../types/nullable';
import { Primitive } from '../../../types/primitive';

export interface $eq {
  $eq: Signature;
}

interface Signature extends FunctionSignature {
  arguments: [a: Nullable<Primitive>, b: Nullable<Primitive>];
  return: boolean;
}
