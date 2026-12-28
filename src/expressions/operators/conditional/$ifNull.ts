import { FunctionSignature } from '../../../types/evaluate';
import { Last } from '../../../types/recursion';

export interface $ifNull {
  $ifNull: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [value: unknown, ...fallbacks: unknown[], fallback: unknown];
  return: ReturnType<this['parameters']>;
}

type ReturnType<Args extends unknown[]> =
  | NonNullable<Args[number]>
  | Extract<Last<Args>, null | undefined>;
