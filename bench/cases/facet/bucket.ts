// $bucket and $bucketAuto
import { aggregate } from '../../../src';
import { Product } from '../../schemas';

export const _bucket = aggregate<Product>()
  .$bucket({
    groupBy: '$price',
    boundaries: [0, 10, 25, 50, 100, 250, 1000],
    default: 'expensive',
    output: {
      count: { $sum: 1 },
      avgRating: { $avg: '$ratings.average' },
      names: { $push: '$name' }
    }
  })
  .toArray();

export const _bucketAuto = aggregate<Product>()
  .$bucketAuto({
    groupBy: '$dimensions.weight',
    buckets: 5,
    granularity: 'R10',
    output: {
      count: { $sum: 1 },
      maxPrice: { $max: '$price' }
    }
  })
  .toArray();
