import { FunctionSignature } from '../../../types/evaluate';
import { StripConst } from '../../const';

export interface $objectToArray {
  $objectToArray: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [obj: object];
  return: Entries<StripConst<this['parameters'][0]>>;
}

type Entries<O> = [keyof O, O[keyof O]];
