import { FunctionSignature } from '../../../types/evaluate';
import { AnyObject } from '../../../types/object';
import { Const } from '../../const';

export interface $let {
  $let: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [input: Const<{ vars: Const<AnyObject>; in: unknown }>];
  return: this['parameters'][0]['in'];
}
