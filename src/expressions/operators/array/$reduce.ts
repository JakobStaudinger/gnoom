import { FunctionSignature } from '../../../types/evaluate';
import { Const } from '../../const';

export interface $reduce {
  $reduce: Signature;
}

interface Signature extends FunctionSignature {
  // TODO: implement correctly with aliases etc.
  parameters: [
    input: Const<{ input: unknown[]; initialValue: unknown; in: unknown }>
  ];
  return: this['parameters'][0]['in'];
}
