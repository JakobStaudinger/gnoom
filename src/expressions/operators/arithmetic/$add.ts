import { FunctionSignature } from '../../../types/evaluate';

export interface $add {
  $add: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [x: number | Date, y: number, ...others: number[]];
  return: this['parameters'][0] extends number ? number : Date;
}
