import { FunctionSignature } from '../types/evaluate';
import { AnyObject } from '../types/object';

export interface $mergeObjects {
  $mergeObjects: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [obj: AnyObject];
  return: this['parameters'][0];
}
