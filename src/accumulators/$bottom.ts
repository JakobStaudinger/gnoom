import { Const } from '../expressions/const';
import { SortSpecification } from '../stages/$sort';
import { AggregateState } from '../types/aggregate-state';
import { FunctionSignature } from '../types/evaluate';

export interface $bottom<State extends AggregateState> {
  $bottom: Signature<State>;
}

interface Signature<State extends AggregateState> extends FunctionSignature {
  parameters: [
    input: Const<{
      sortBy: Const<SortSpecification<State>>;
      output: unknown;
    }>
  ];
  return: this['parameters'][0]['output'];
}
