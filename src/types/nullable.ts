export type Nullable<T> = T | null | undefined;

export type WidenNull<T> = null extends T
  ? Nullable<T>
  : undefined extends T
    ? Nullable<T>
    : T;

/**
 * Models how MongoDB operators propagate nullish arguments to their result.
 * - `null` if any argument can only ever be `null | undefined`
 * - `T | null` if any argument may be nullish
 * - `T` if no argument can be nullish
 *
 * `T` is the operator's result type for non-null arguments. `Args` are the
 * arguments that propagate null: either a tuple, usually `this['parameters']`,
 * or a single value, e.g. `this['parameters'][0]['date']`.
 *
 * Arrays are always treated as a list of arguments. Wrap a single argument that
 * can itself be an array in a tuple, e.g. `[this['parameters'][0]]`.
 */
export type PropagateNull<T, Args> = PropagateNullFromTuple<T, ToTuple<Args>>;

export type ApplyOnNull<T, Options> = Options extends { onNull: infer OnNull }
  ? T extends null | undefined
    ? OnNull
    : T
  : T;

type ToTuple<Args> = [Args] extends [readonly unknown[]] ? Args : [Args];

type PropagateNullFromTuple<T, Args extends readonly unknown[]> =
  true extends IsAlwaysNullish<Args>
    ? null
    : IsNullable<Args[number]> extends true
      ? T | null
      : T;

// `this['parameters']` is an intersection of the declared and the actual tuple.
// Mapping over `keyof Args` directly would map both tuples separately and
// intersect the results, so look up the elements by their index keys instead.
type IsAlwaysNullish<Args extends readonly unknown[]> = {
  [K in IndexKeys<Args>]: [NonNullable<Args[K]>] extends [never] ? true : false;
}[IndexKeys<Args>];

type IndexKeys<Args extends readonly unknown[]> = keyof Args & `${number}`;

type IsNullable<T> = null extends T ? true : undefined extends T ? true : false;
