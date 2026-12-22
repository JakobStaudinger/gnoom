// Type conversion operators
import { aggregate } from '../../../src';
import { Wide } from '../../schemas';

export const _pipeline = aggregate<Wide>()
  .$addFields({
    str: { $toString: '$n01' },
    int: { $toInt: '$s01' },
    dbl: { $toDouble: '$s02' },
    bool: { $toBool: '$n02' },
    date: { $toDate: '$n03' },
    type: { $type: '$o01' },
    isNum: { $isNumber: '$o04' },
    converted: {
      $convert: { input: '$s03', to: 'int', onError: 0, onNull: -1 }
    }
  })
  .toArray();
