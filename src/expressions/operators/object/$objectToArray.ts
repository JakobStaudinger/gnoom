import { FunctionSignature } from '../../../types/evaluate';
import { StripConst } from '../../const';

export interface $objectToArray {
  $objectToArray: Signature;
}

interface Signature extends FunctionSignature {
  arguments: [obj: object];
  return: Entries<StripConst<this['arguments'][0]>>;
}

type Entries<O> = [keyof O, O[keyof O]];
