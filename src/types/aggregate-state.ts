import { Aggregate } from '../aggregate';
import { GnoomError } from './error';
import { Simplify } from './simplify';

export interface AggregateState<
  T extends object = object,
  Vars extends object = object,
  HasStage extends boolean = boolean,
  AllowedStages extends string = string,
  FinalStage extends string = string
> {
  T: T;
  variables: Vars;
  hasStage: HasStage;
  allowedStages: AllowedStages;
  finalStage: FinalStage;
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
> = {
  [K in keyof State | keyof Changes]: K extends 'hasStage'
    ? true
    : K extends keyof Changes
      ? Simplify<Changes[K]>
      : K extends keyof State
        ? State[K]
        : never;
};

export type WithType<State extends AggregateState, T extends object> = Omit<
  State,
  'T'
> & { T: T };

export type InitialState<T extends object> = AggregateState<
  T,
  object,
  false,
  string,
  never
>;

export type NestedPipelineState<
  T extends object,
  AllowedStages extends AggregateState['allowedStages'],
  Variables extends object
> = AggregateState<T, Variables, false, AllowedStages, never>;
