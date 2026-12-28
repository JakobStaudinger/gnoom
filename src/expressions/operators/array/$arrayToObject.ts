import { FunctionSignature } from '../../../types/evaluate';

export interface $arrayToObject {
  $arrayToObject: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [array: [key: PropertyKey, value: unknown][]];
  return: Record<
    this['parameters'][0][number][0],
    this['parameters'][0][number][1]
  >;
}
