import { FunctionSignature } from '../../../types/evaluate';

export interface $ln {
  $ln: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [x: number | null];
  return: this['parameters'][0];
}
