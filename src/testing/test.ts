import {
  MismatchArgs,
  StrictEqualUsingTSInternalIdenticalToOperator
} from 'expect-type';
import {
  AccumulatorExpression,
  EvaluateAccumulatorExpression
} from '../accumulators';
import { aggregate } from '../aggregate';
import { AggregateState, InitialState } from '../types/aggregate-state';
import { GnoomError } from '../types/error';
import { DatabaseInstance } from './database-instance';

interface TestData {
  schema: AggregateState;
}

interface CallbackData<S extends AggregateState> {
  withData(data: S['T'][]): void;

  test(name: string): {
    accumulator<const E extends AccumulatorExpression<S>>(
      accumulator: E
    ): AssertResult<EvaluateAccumulatorExpression<S, E>>;
  };
}

interface AssertResult<R> {
  assert<const T>(value?: T, ...errors: NoInfer<AssertValue<T, R>>): void;
  assertError<const E extends string>(
    message: E,
    ...errors: NoInfer<AssertError<E, R>>
  ): void;
}

type AssertValue<T, R> = MismatchArgs<
  StrictEqualUsingTSInternalIdenticalToOperator<R, T>,
  true
>;

type AssertError<E extends string, R> =
  R extends GnoomError<{ message: E }>
    ? []
    : [GnoomError<{ message: 'Error does not match'; expected: E; actual: R }>];

export class Test<T extends TestData> {
  private constructor(private name: string) {}

  public static new<Input extends object>(name: string) {
    return new Test<TestData & { input: Input }>(name);
  }

  public withSchema<S extends object>(): Test<T & { schema: InitialState<S> }> {
    return this;
  }

  public build(callback: (props: CallbackData<T['schema']>) => void) {
    let database: DatabaseInstance;

    describe(this.name, () => {
      beforeAll(async () => {
        database = await DatabaseInstance.new();
      });

      beforeEach(async () => {
        await database.drop();
      });

      callback({
        withData: (data) => {
          beforeEach(async () => {
            await database.insertData({ testData: data });
          });
        },

        test: (name) => {
          return {
            accumulator: (accumulator) =>
              testCase(name, async () => {
                const [doc] = await aggregate<T['schema']>()
                  .$group({
                    _id: null,
                    accumulator
                  })
                  .execute(database.collection('testData'));

                return doc?.accumulator;
              })
          };
        }
      });

      afterAll(async () => {
        await database.close();
      });
    });
  }
}

function testCase<T>(
  name: string,
  implementation: () => Promise<T>
): AssertResult<unknown> {
  return {
    assert: (...args) => {
      it(name, async () => {
        if (args.length > 0) {
          const result = await implementation();
          expect(result).toEqual(args[0]);
        }
      });
    },
    assertError: () => {
      it(name, async () => {
        await expect(implementation).rejects.toThrow();
      });
    }
  };
}
