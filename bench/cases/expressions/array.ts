// Array operators: $filter, $map, $reduce, $sortArray, $slice, ...
// NOTE: gnoom does not support $$this / $$value inside $map/$filter/$reduce yet,
// so the inner expressions only reference document fields.
import { aggregate } from '../../../src';
import { Order } from '../../schemas';

export const _pipeline = aggregate<Order>()
  .$addFields({
    expensiveItems: {
      $filter: {
        input: '$items',
        as: 'item',
        cond: { $gt: ['$payment.amount', 100] }
      }
    },
    skus: { $map: { input: '$items', in: '$orderNumber' } },
    itemTotals: {
      $map: {
        input: '$items',
        in: { $multiply: ['$payment.amount', '$shipping.cost'] }
      }
    },
    totalQuantity: {
      $reduce: {
        input: '$items',
        initialValue: 0,
        in: { $add: ['$payment.amount', '$shipping.cost'] }
      }
    },
    sortedItems: { $sortArray: { input: '$items', sortBy: { unitPrice: -1 } } },
    firstItem: { $arrayElemAt: ['$items', 0] },
    lastTag: { $last: '$tags' },
    firstTwoTags: { $slice: ['$tags', 2] },
    itemCount: { $size: '$items' },
    hasGiftTag: { $in: ['gift', '$tags'] },
    allTags: { $concatArrays: ['$tags', ['imported']] },
    reversedTags: { $reverseArray: '$tags' },
    tagIndex: { $indexOfArray: ['$tags', 'gift'] },
    isArray: { $isArray: '$tags' },
    range: { $range: [0, 10, 2] }
  })
  .$match({ itemCount: { $gt: 0 } })
  .toArray();
