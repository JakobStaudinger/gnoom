import { FunctionSignature } from '../../../types/evaluate';
import { Const } from '../../const';

export interface $replaceOne {
  $replaceOne: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [
    input: Const<{
      input: string;
      find: string;
      replacement: string;
    }>
  ];
  return: string;
}
