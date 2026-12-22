// $group with a compound (object) _id built from expressions
import { aggregate } from '../../../src';
import { PageView } from '../../schemas';

export const _pipeline = aggregate<PageView>()
  .$group({
    _id: {
      year: { $year: '$timestamp' },
      month: { $month: '$timestamp' },
      day: { $dayOfMonth: '$timestamp' },
      country: '$geo.country',
      device: '$device.type'
    },
    views: { $sum: 1 },
    totalDuration: { $sum: '$durationMs' },
    sessions: { $addToSet: '$sessionId' }
  })
  .$sort({ '_id.year': -1, '_id.month': -1, '_id.day': -1 })
  .$project({
    _id: 0,
    date: '$_id',
    views: 1,
    avgDuration: { $divide: ['$totalDuration', '$views'] },
    uniqueSessions: { $size: '$sessions' }
  })
  .toArray();
