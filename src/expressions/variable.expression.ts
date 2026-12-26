import { Timestamp } from 'mongodb';
import { AggregateState } from '../types/aggregate-state';
import {
  EvaluatePathLikeExpression,
  PathLikeExpression
} from './path-like.expression';

export type VariableExpression<State extends AggregateState> =
  PathLikeExpression<'$$', SystemVariables<State['T'], State['variables']>>;

export type EvaluateVariableExpression<
  State extends AggregateState,
  Path extends string
> = EvaluatePathLikeExpression<
  '$$',
  SystemVariables<State['T'], State['variables']>,
  Path
>;

interface DefaultSystemVariables<T extends object> {
  ROOT: T;
  CURRENT: T;
  NOW: Date;
  CLUSTER_TIME: Timestamp;
  REMOVE: undefined;
}

type SystemVariables<T extends object, Vars extends object> = Omit<
  DefaultSystemVariables<T>,
  keyof Vars
> &
  Vars;
