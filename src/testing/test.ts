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
import {
  AggregateExpression,
  EvaluateAggregateExpression
} from '../expressions';

interface TestData {
  schema: AggregateState;
}

interface CallbackData<S extends AggregateState> {
  test(name: string): TestCase<S>;
  context(name: string): TestContext<S>;
}

interface TestCase<S extends AggregateState> {
  before: AsyncCallback[];

  withSchema<Schema extends object>(
    data?: Schema[],
    options?: { clear: boolean }
  ): TestCase<InitialState<Schema>>;

  accumulator<const E extends AccumulatorExpression<S>>(
    accumulator: E
  ): AssertResult<EvaluateAccumulatorExpression<S, E>>;
  expression<const E extends AggregateExpression<S>>(
    expression: E
  ): AssertResult<EvaluateAggregateExpression<S, E>>;
}

interface TestContext<S extends AggregateState> {
  before: SyncCallback[];
  after: SyncCallback[];

  withSchema<Schema extends object>(
    data?: Schema[],
    options?: { clear: boolean }
  ): TestContext<InitialState<Schema>>;

  build(callback: (data: CallbackData<S>) => void): void;
}

interface AssertResult<R> {
  assert<const T>(value?: T, ...errors: NoInfer<AssertValue<T, R>>): void;
  assertError<const E extends string>(
    message: E,
    options?: {
      runtime?:
        | { check?: true; expect: { value: unknown } | { error: Error } }
        | { check: false };
    },
    ...errors: NoInfer<AssertError<E, R>>
  ): void;
}

type AssertValue<T, R> =
  MismatchArgs<
    StrictEqualUsingTSInternalIdenticalToOperator<R, T>,
    true
  > extends []
    ? []
    : [GnoomError<{ message: 'Assertion failed'; expected: T; actual: R }>];

type AssertError<E extends string, R> =
  R extends GnoomError<{ message: E }>
    ? []
    : [GnoomError<{ message: 'Error does not match'; expected: E; actual: R }>];

export class Test<T extends TestData> {
  private context: TestContext<T['schema']>;

  private constructor(name: string) {
    this.context = this.buildContext(name);
  }

  public static new<Input extends object>(name: string) {
    return new Test<TestData & { input: Input }>(name);
  }

  private buildContext(name: string): TestContext<T['schema']> {
    let database: DatabaseInstance;
    const context = testContext(() => database)(name);
    context.before.push(() => {
      beforeAll(async () => {
        database = await DatabaseInstance.new();
      });

      beforeEach(async () => {
        await database.drop();
      });
    });

    context.after.push(() => {
      afterAll(async () => {
        await database.close();
      });
    });

    return context;
  }

  public withSchema<S extends object>(
    data?: S[],
    options?: { clear: boolean }
  ): Test<T & { schema: InitialState<S> }> {
    const self = this as ReturnType<typeof this.withSchema<S>>;
    self.context.withSchema(data, options);
    return self;
  }

  public build(callback: (props: CallbackData<T['schema']>) => void) {
    this.context.build(callback);
  }
}

type GetDatabase = () => DatabaseInstance;

function testContext<S extends AggregateState>(
  getDatabase: GetDatabase
): (name: string) => TestContext<S> {
  return (name) => ({
    before: [],
    after: [],

    withSchema<Schema extends object>(
      data?: Schema[],
      options?: { clear: boolean }
    ) {
      this.before.push(() => {
        beforeEach(async () => {
          if (options?.clear !== false) {
            await getDatabase().drop();
          }

          if (data != null) {
            await getDatabase().insertData({ testData: data });
          }
        });
      });

      return this as ReturnType<typeof this.withSchema<Schema>>;
    },

    build(callback) {
      describe(name, () => {
        for (const fn of this.before) {
          fn();
        }

        callback({
          context: testContext(getDatabase),

          test: testCase<S>(getDatabase)
        });

        for (const fn of this.after) {
          fn();
        }
      });
    }
  });
}

function testCase<S extends AggregateState>(
  getDatabase: GetDatabase
): (name: string) => TestCase<S> {
  return (name) => ({
    before: [] as AsyncCallback[],

    withSchema<Schema extends object>(
      data?: Schema[],
      options?: { clear: boolean }
    ) {
      this.before.push(async () => {
        if (options?.clear !== false) {
          await getDatabase().drop();
        }

        if (data != null) {
          await getDatabase().insertData({ testData: data });
        }
      });

      return this as ReturnType<typeof this.withSchema<Schema>>;
    },

    accumulator(accumulator) {
      return assertion(name, this.before, async () => {
        const [doc] = await aggregate<S>()
          .$group({
            _id: null,
            accumulator
          })
          .execute(getDatabase().collection('testData'));

        return doc?.accumulator;
      });
    },
    expression(expression) {
      return assertion(name, this.before, async () => {
        const [doc] = await aggregate<S>()
          .$replaceWith({ result: expression })
          .execute(getDatabase().collection('testData'));

        return doc?.result;
      });
    }
  });
}

interface SyncCallback {
  (): void;
}

interface AsyncCallback {
  (): void | Promise<void>;
}

function assertion<T>(
  name: string,
  before: AsyncCallback[],
  implementation: () => Promise<T>
): AssertResult<unknown> {
  return {
    assert: (...args) => {
      it(name, async () => {
        for (const fn of before) {
          await fn();
        }

        if (args.length > 0) {
          const result = await implementation();
          expect(result).toEqual(args[0]);
        }
      });
    },
    assertError: (_message, options) => {
      it(name, async () => {
        if (options?.runtime?.check === false) {
          return;
        }

        for (const fn of before) {
          await fn();
        }

        const expected =
          options?.runtime?.expect != null && 'value' in options.runtime.expect
            ? options.runtime.expect
            : undefined;

        if (expected) {
          const result = await implementation();
          expect(result).toEqual(expected.value);
        } else {
          const errors =
            options?.runtime?.expect != null &&
            'error' in options.runtime.expect
              ? [options.runtime.expect.error]
              : [];

          await expect(implementation).rejects.toThrow(...errors);
        }
      });
    }
  };
}
