import { Nullable } from './nullable';

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export type NonCollapsingUnknown = Nullable<{}>;

export type NonCollapsingString = string & {};

export type NonCollapsingNumber = number & {};
