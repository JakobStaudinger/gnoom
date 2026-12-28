import { expectTypeOf } from 'expect-type';
import { FunctionSignature } from './evaluate';
import { Nullable, PropagateNull, ApplyOnNull } from './nullable';

describe('PropagateNull', () => {
  it('should return T if no argument can be nullish', () => {
    expectTypeOf<PropagateNull<number, [number]>>().toEqualTypeOf<number>();
    expectTypeOf<PropagateNull<Date, [Date, number]>>().toEqualTypeOf<Date>();
  });

  it('should return T | null if any argument may be nullish', () => {
    expectTypeOf<PropagateNull<number, [number | null]>>().toEqualTypeOf<
      number | null
    >();
    expectTypeOf<PropagateNull<number, [number | undefined]>>().toEqualTypeOf<
      number | null
    >();
    expectTypeOf<
      PropagateNull<Date, [Date, number | undefined]>
    >().toEqualTypeOf<Date | null>();
  });

  it('should return null if any argument is always nullish', () => {
    expectTypeOf<PropagateNull<number, [null]>>().toEqualTypeOf<null>();
    expectTypeOf<PropagateNull<number, [undefined]>>().toEqualTypeOf<null>();
    expectTypeOf<
      PropagateNull<number, [null | undefined]>
    >().toEqualTypeOf<null>();
    expectTypeOf<
      PropagateNull<number, [number | null, undefined]>
    >().toEqualTypeOf<null>();
  });

  it('should not treat any or unknown as always nullish', () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    expectTypeOf<PropagateNull<number, [any]>>().toEqualTypeOf<number | null>();
    expectTypeOf<PropagateNull<number, [unknown]>>().toEqualTypeOf<
      number | null
    >();
  });

  it('should support the parameters of a function signature', () => {
    interface Signature extends FunctionSignature {
      parameters: [x: Nullable<number>, y: Nullable<number>];
      return: PropagateNull<number, this['parameters']>;
    }
    type Return<Args> = (Signature & { parameters: Args })['return'];

    expectTypeOf<Return<[number, number]>>().toEqualTypeOf<number>();
    expectTypeOf<Return<[number, number | undefined]>>().toEqualTypeOf<
      number | null
    >();
    expectTypeOf<Return<[number, null]>>().toEqualTypeOf<null>();
    expectTypeOf<Return<[undefined, number | null]>>().toEqualTypeOf<null>();
  });

  it('should support variadic signatures', () => {
    interface Signature extends FunctionSignature {
      parameters: [x: Nullable<number>, ...others: Nullable<number>[]];
      return: PropagateNull<number, this['parameters']>;
    }
    type Return<Args> = (Signature & { parameters: Args })['return'];

    expectTypeOf<Return<[number, number, number]>>().toEqualTypeOf<number>();
    expectTypeOf<Return<[number, number, number | null]>>().toEqualTypeOf<
      number | null
    >();
    expectTypeOf<Return<[number, number, null]>>().toEqualTypeOf<null>();
  });

  it('should support checking only some fields of object parameters', () => {
    interface Signature extends FunctionSignature {
      parameters: [x: { date: Nullable<Date>; onNull?: unknown }];
      return: PropagateNull<string, this['parameters'][0]['date']>;
    }
    type Return<Args> = (Signature & { parameters: Args })['return'];

    expectTypeOf<
      Return<[{ date: Date; onNull: null }]>
    >().toEqualTypeOf<string>();
    expectTypeOf<Return<[{ date: Date | null }]>>().toEqualTypeOf<
      string | null
    >();
    expectTypeOf<Return<[{ date: null }]>>().toEqualTypeOf<null>();
  });

  it('should accept a single value instead of a tuple', () => {
    expectTypeOf<PropagateNull<string, number>>().toEqualTypeOf<string>();
    expectTypeOf<PropagateNull<string, number | null>>().toEqualTypeOf<
      string | null
    >();
    expectTypeOf<PropagateNull<string, number | undefined>>().toEqualTypeOf<
      string | null
    >();
    expectTypeOf<PropagateNull<string, null>>().toEqualTypeOf<null>();
    expectTypeOf<PropagateNull<string, undefined>>().toEqualTypeOf<null>();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    expectTypeOf<PropagateNull<string, any>>().toEqualTypeOf<string | null>();
    expectTypeOf<PropagateNull<string, unknown>>().toEqualTypeOf<
      string | null
    >();
  });

  it('should support an array argument wrapped in a tuple', () => {
    expectTypeOf<
      PropagateNull<number, [(string | null)[]]>
    >().toEqualTypeOf<number>();
    expectTypeOf<PropagateNull<number, [string[] | null]>>().toEqualTypeOf<
      number | null
    >();
  });
});

describe('ApplyOnNull', () => {
  it('should replace null and undefined with the type of onNull', () => {
    expectTypeOf<
      ApplyOnNull<number | null, { onNull: string }>
    >().toEqualTypeOf<number | string>();
    expectTypeOf<
      ApplyOnNull<number | undefined, { onNull: string }>
    >().toEqualTypeOf<number | string>();
    expectTypeOf<
      ApplyOnNull<null, { onNull: string }>
    >().toEqualTypeOf<string>();
  });

  it('should return T if it does not include null', () => {
    expectTypeOf<
      ApplyOnNull<number, { onNull: string }>
    >().toEqualTypeOf<number>();
  });

  it('should return T if onNull was not passed', () => {
    expectTypeOf<ApplyOnNull<number | null, { input: number }>>().toEqualTypeOf<
      number | null
    >();
  });

  it('should support the parameters of a function signature', () => {
    interface Signature extends FunctionSignature {
      parameters: [x: { date: Nullable<Date>; onNull?: unknown }];
      return: ApplyOnNull<
        PropagateNull<string, this['parameters'][0]['date']>,
        this['parameters'][0]
      >;
    }
    type Return<Args> = (Signature & { parameters: Args })['return'];

    expectTypeOf<Return<[{ date: Date | null }]>>().toEqualTypeOf<
      string | null
    >();
    expectTypeOf<
      Return<[{ date: Date | null; onNull: number }]>
    >().toEqualTypeOf<string | number>();
    expectTypeOf<
      Return<[{ date: null; onNull: number }]>
    >().toEqualTypeOf<number>();
    expectTypeOf<
      Return<[{ date: Date; onNull: number }]>
    >().toEqualTypeOf<string>();
  });
});
