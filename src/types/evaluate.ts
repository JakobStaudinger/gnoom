import { StripConst } from '../expressions/const';
import { AggregateState } from './aggregate-state';
import { GnoomError } from './error';
import { MongoParametersToTypeScriptSyntax } from './map-syntax';

export interface FunctionSignature {
  arguments: unknown;
  rawInput: unknown;
  return: unknown;
}

export type EvaluateFunctionLikeExpression<
  State extends AggregateState,
  E,
  Map,
  Name extends string
> = {
  [K in keyof E & string]: EvaluateFunctionLikeExpressionHelper<
    State,
    E,
    K,
    Map,
    Name
  >;
}[keyof E & string];

type EvaluateFunctionLikeExpressionHelper<
  State extends AggregateState,
  E,
  K extends keyof E & string,
  Map,
  ExpressionType extends string
> = K extends keyof Map
  ? Map[K] extends infer Sig
    ? Sig extends FunctionSignature
      ? MongoParametersToTypeScriptSyntax<State, E[K]> extends infer Args
        ? Args extends Sig['arguments']
          ? StripConst<(Sig & { arguments: Args; rawInput: E[K] })['return']>
          : GnoomError<{
              message: `Invalid arguments passed to ${ExpressionType} "${K}"`;
              name: K;
              signature: (
                ...args: CoerceArray<Sig['arguments']>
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
