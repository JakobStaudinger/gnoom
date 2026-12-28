import { FunctionSignature } from '../../../types/evaluate';

export interface $subtract {
  $subtract: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [x: number | Date, y: number] | [x: Date, y: Date];
  return: this['parameters'][0] extends Date
    ? this['parameters'][1] extends Date
      ? number
      : Date
    : number;
}
