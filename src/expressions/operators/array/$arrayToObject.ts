import { ArrayIndexKeys } from '../../../types/array';
import { FunctionSignature } from '../../../types/evaluate';
import { UnionToIntersection } from '../../../types/union-to-intersection';
import { StripConst } from '../../const';

export interface $arrayToObject {
  $arrayToObject: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [array: [key: PropertyKey, value: unknown][]];
  return: this['arguments'] extends [
    infer Arr extends [key: PropertyKey, value: unknown][]
  ]
    ? UnionToIntersection<
        {
          [K in ArrayIndexKeys<Arr>]: {
            [P in StripConst<Arr[K][0]>]: StripConst<Arr[K][1]>;
          };
        }[ArrayIndexKeys<Arr>]
      >
    : never;
}
