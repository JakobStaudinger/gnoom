import { FunctionSignature } from '../../../types/evaluate';
import { Simplify } from '../../../types/simplify';

export interface $literal {
  $literal: Signature;
}

interface Signature extends FunctionSignature {
  rawInput: unknown;
  return: Simplify<Writable<this['rawInput']>>;
}

type Writable<T> = {
  -readonly [K in keyof T]: Writable<T[K]>;
};
