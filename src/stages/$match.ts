import { Aggregate } from '../aggregate';
import { EvaluateQueryPredicate, QueryPredicate } from '../query-predicates';
import { AggregateState, WithNewType } from '../types/aggregate-state';

export interface $match<State extends AggregateState> {
  $match: <const S extends Specification<State>>(
    specification: S & NoInfer<RejectUnknownKeys<State, S>>
  ) => Aggregate<Output<State, S>>;
}

type Specification<State extends AggregateState> = QueryPredicate<State> & {
  $sampleRate?: number;
  $jsonSchema?: unknown;
};

type RejectUnknownKeys<State extends AggregateState, S> = {
  [K in keyof S as K extends keyof Specification<State> ? never : K]: never;
};

type Output<
  State extends AggregateState,
  S extends Specification<State>
> = WithNewType<State, EvaluateQueryPredicate<State, S>>;
