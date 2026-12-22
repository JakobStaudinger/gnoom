import { Timestamp } from 'mongodb';
import { Aggregate } from '../aggregate';
import { AnyObject, EmptyObject } from './object';
import { GnoomError } from './error';
import { Simplify } from './simplify';

export interface AggregateState {
  T: object;
  systemVariables: SystemVariables<object>;
  hasStage: boolean;
  allowedStages: string;
  finalStage: string;
}

export interface SystemVariables<T> {
  NOW: Date;
  CLUSTER_TIME: Timestamp;
  ROOT: T;
  CURRENT: T;
  REMOVE: undefined;
}

export type UnlessFinalized<
  State extends AggregateState,
  T
> = State['finalStage'] extends never
  ? T
  : (
      error: GnoomError<{
        message: `${State['finalStage']} must be the last stage in a pipeline.`;
      }>
    ) => Aggregate<State>;

export type MustBeFirstStage<
  State extends AggregateState,
  T
> = State['hasStage'] extends true
  ? (
      error: GnoomError<{ message: 'Must be the first stage in a pipeline' }>
    ) => Aggregate<State>
  : T;

export type AddStage<
  State extends AggregateState,
  Changes extends Partial<AggregateState>
> = PipelineState<
  Changes extends { T: infer T extends object } ? Simplify<T> : State['T'],
  Changes extends { systemVariables: infer V extends SystemVariables<object> }
    ? V
    : State['systemVariables'],
  Changes extends { allowedStages: infer A extends string }
    ? A
    : State['allowedStages'],
  Changes extends { finalStage: infer F extends string }
    ? F
    : State['finalStage']
>;

// Like AddStage<State, { T: T }>, but without wrapping T in Simplify. Use it
// when T is already a single flat (mapped) object type: every extra wrapper
// adds one level of instantiation depth per stage, and TypeScript gives up
// (TS2589) at 100 levels.
export type WithNewType<
  State extends AggregateState,
  T extends object
> = PipelineState<
  T,
  State['systemVariables'],
  State['allowedStages'],
  State['finalStage']
>;

// An interface reference: its type arguments are resolved eagerly, so no
// chain of lazily evaluated mapped types builds up across stages.
export interface PipelineState<
  T extends object,
  V extends SystemVariables<object>,
  A extends string,
  F extends string
> {
  T: T;
  systemVariables: V;
  hasStage: true;
  allowedStages: A;
  finalStage: F;
}

export type WithType<State extends AggregateState, T extends object> = Omit<
  State,
  'T'
> & { T: T };

export interface InitialState<T> {
  T: T;
  hasStage: false;
  allowedStages: string;
  finalStage: never;
  systemVariables: SystemVariables<this['T']>;
}
type AssertExtendsAggregateState<State extends AggregateState> = State;
type _InitialStateGuard = AssertExtendsAggregateState<InitialState<object>>;

export interface NestedPipelineState<
  T,
  AllowedStages extends AggregateState['allowedStages'],
  Variables extends AnyObject
> {
  T: T;
  hasStage: false;
  allowedStages: AllowedStages;
  finalStage: never;
  systemVariables: Variables extends EmptyObject
    ? SystemVariables<this['T']>
    : SystemVariables<this['T']> & Variables;
}

type _NestedPipelineStateGuard = AssertExtendsAggregateState<
  NestedPipelineState<object, string, EmptyObject>
>;
