import { FunctionSignature } from '../../../types/evaluate';
import { Const } from '../../const';
import {
  BinaryFormat,
  ByteOrder,
  ConvertibleTypeIdentifier,
  IdentifierToType,
  Subtype
} from './types';

export interface $convert {
  $convert: Signature;
}

interface Signature extends FunctionSignature {
  parameters: [
    input: Const<{
      input: unknown;
      to:
        | ConvertibleTypeIdentifier
        | { type: ConvertibleTypeIdentifier; subtype?: Subtype };
      byteOrder?: ByteOrder;
      format?: BinaryFormat;
      onError?: unknown;
      onNull?: unknown;
    }>
  ];
  return:
    | IdentifierToType<
        this['parameters'][0]['to'] extends
          | { type: infer T extends ConvertibleTypeIdentifier }
          | (infer T extends ConvertibleTypeIdentifier)
          ? T
          : never
      >
    | this['parameters'][0]['onError']
    | this['parameters'][0]['onNull'];
}
