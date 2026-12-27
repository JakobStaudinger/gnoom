import { Aggregate } from '../aggregate';
import { TimeUnit } from '../expressions/operators/date/types';
import { AddStage, AggregateState } from '../types/aggregate-state';
import { DeepKeyof, DeepPartial, DeepType, FromDeepEntry } from '../types/deep';
import { GnoomError } from '../types/error';
import { Merge } from '../types/merge';
import { Nullable } from '../types/nullable';
import { Simplify } from '../types/simplify';
import { UnionToIntersection } from '../types/union-to-intersection';

export interface $densify<State extends AggregateState> {
  $densify: <
    const F extends DeepKeyof<State['T']>,
    const P extends DeepKeyof<State['T']>,
    const S extends Specification<State, F>
  >(
    specification: S & {
      field: F;
      partitionByFields?: P[];
    }
  ) => Aggregate<Simplify<Output<State, F, P>>>;
}

interface Specification<
  State extends AggregateState,
  F extends DeepKeyof<State['T']>
> {
  field: F;
  partitionByFields?: DeepKeyof<State['T']>[];
  range: {
    bounds:
      | 'full'
      | 'partition'
      | [lower: DeepType<State['T'], F>, upper: DeepType<State['T'], F>];
    step: number;
  } & (DeepType<State['T'], F> extends Date ? { unit: TimeUnit } : unknown);
}

type Output<
  State extends AggregateState,
  F extends DeepKeyof<State['T']>,
  P extends DeepKeyof<State['T']>
> = AddStage<
  State,
  {
    T: DeepType<State['T'], F> extends Nullable<Date | number>
      ? Merge<
          DeepPartial<State['T']>,
          UnionToIntersection<
            F | P extends infer K
              ? K extends string
                ? FromDeepEntry<K, NonNullable<DeepType<State['T'], K>>>
                : never
              : never
          >
        >
      : {
          error: GnoomError<{
            message: '$densify.field must be a Date or a number';
          }>;
        };
  }
>;
