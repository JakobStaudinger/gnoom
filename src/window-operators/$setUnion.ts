import { FunctionSignature } from '../types/evaluate';

export interface $setUnion {
  $setUnion: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [value: unknown[]];
  return: this['parameters'][0];
}
