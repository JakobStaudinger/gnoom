// Web analytics: sessionize page views and compute funnel / engagement metrics
import { aggregate } from '../../../src';
import { PageView } from '../../schemas';

export const _pipeline = aggregate<PageView>()
  .$match({
    timestamp: { $gte: new Date('2025-06-01') },
    'device.type': { $ne: 'tablet' }
  })
  .$sort({ sessionId: 1, timestamp: 1 })
  .$group({
    _id: '$sessionId',
    userId: { $first: '$userId' },
    start: { $min: '$timestamp' },
    end: { $max: '$timestamp' },
    pages: { $push: '$url' },
    totalDuration: { $sum: '$durationMs' },
    country: { $first: '$geo.country' },
    device: { $first: '$device.type' },
    entry: { $first: '$url' },
    referrer: { $first: '$referrer' }
  })
  .$addFields({
    pageCount: { $size: '$pages' },
    sessionLength: {
      $dateDiff: { startDate: '$start', endDate: '$end', unit: 'second' }
    },
    bounced: { $eq: [{ $size: '$pages' }, 1] },
    reachedCheckout: { $in: ['/checkout', '$pages'] },
    day: { $dateToString: { date: '$start', format: '%Y-%m-%d' } }
  })
  .$group({
    _id: { day: '$day', country: '$country', device: '$device' },
    sessions: { $sum: 1 },
    bounces: { $sum: { $cond: ['$bounced', 1, 0] } },
    checkouts: { $sum: { $cond: ['$reachedCheckout', 1, 0] } },
    avgPages: { $avg: '$pageCount' },
    avgLength: { $avg: '$sessionLength' }
  })
  .$addFields({
    bounceRate: { $divide: ['$bounces', '$sessions'] },
    conversionRate: { $divide: ['$checkouts', '$sessions'] }
  })
  .$sort({ '_id.day': 1, sessions: -1 })
  .toArray();
