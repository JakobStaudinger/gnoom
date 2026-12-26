import { Primitive } from '../types/primitive';

declare const CONST_MARKER: unique symbol;

export type Const<T> = T & {
  [CONST_MARKER]: never;
};

export type StripConst<T> =
  T extends Const<infer Inner>
    ? Inner extends Primitive
      ? StripConst<Inner>
      : { [K in keyof Inner]: StripConst<Inner[K]> }
    : T extends readonly unknown[]
      ? { [K in keyof T]: StripConst<T[K]> }
      : T;
