import { FunctionSignature } from '../../../types/evaluate';
import { Const } from '../../const';

export interface $switch {
  $switch: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [
    input: Const<{
      branches: Const<Const<{ case: boolean; then: unknown }>[]>;
      default?: unknown;
    }>
  ];
  return:
    | this['parameters'][0]['branches'][number]['then']
    | this['parameters'][0]['default'];
}
