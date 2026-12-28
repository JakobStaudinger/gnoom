import { StripConst } from '../expressions/const';
import { AggregateState } from './aggregate-state';
import { GnoomError } from './error';
import { MongoParametersToTypeScriptSyntax } from './map-syntax';

export interface FunctionSignature {
  parameters: unknown;
  /**
   * Actual arguments passed to the function, not intersected with the declaration
   */
  arguments: unknown;
  rawInput: unknown;
  return: unknown;
}

export type EvaluateFunctionLikeExpression<
  State extends AggregateState,
  Expression,
  Map,
  Name extends string
> = {
  [K in keyof Expression & string]: EvaluateFunctionLikeExpressionHelper<
    State,
    Expression,
    K,
    Map,
    Name
  >;
}[keyof Expression & string];

type EvaluateFunctionLikeExpressionHelper<
  State extends AggregateState,
  Expression,
  K extends keyof Expression & string,
  Map,
  ExpressionType extends string
> = K extends keyof Map
  ? Map[K] extends infer Sig
    ? Sig extends FunctionSignature
      ? MongoParametersToTypeScriptSyntax<
          State,
          Expression[K]
        > extends infer Args
        ? Args extends Sig['parameters']
          ? StripConst<
              (Sig & {
                parameters: Args;
                arguments: Args;
                rawInput: Expression[K];
              })['return']
            >
          : GnoomError<{
              message: `Invalid arguments passed to ${ExpressionType} "${K}"`;
              name: K;
              signature: (
                ...args: CoerceArray<Sig['parameters']>
              ) => Sig['return'];
              arguments: Args;
            }>
        : never
      : GnoomError<{
          message: `Error in declaration of ${ExpressionType} "${K}". This is a bug in the libary, please report this issue.`;
        }>
    : never
  : GnoomError<{ message: `Unknown ${ExpressionType} "${K}"`; name: K }>;

type CoerceArray<T> = T extends readonly unknown[] ? T : [T];
