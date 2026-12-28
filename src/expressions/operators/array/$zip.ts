import { FunctionSignature } from '../../../types/evaluate';
import { Const } from '../../const';

export interface $zip {
  $zip: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [
    input: Const<{
      inputs: unknown[][];
      useLongestLength?: boolean;
      defaults?: unknown[];
    }>
  ];
  return: this['parameters'][0]['inputs'][number][number][];
}
