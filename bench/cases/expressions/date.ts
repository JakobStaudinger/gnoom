// Date operators
import { aggregate } from '../../../src';
import { PageView } from '../../schemas';

export const _pipeline = aggregate<PageView>()
  .$addFields({
    day: { $dateToString: { date: '$timestamp', format: '%Y-%m-%d' } },
    year: { $year: '$timestamp' },
    month: { $month: '$timestamp' },
    dayOfWeek: { $dayOfWeek: '$timestamp' },
    hour: { $hour: '$timestamp' },
    isoWeek: { $isoWeek: '$timestamp' },
    week: { $dateTrunc: { date: '$timestamp', unit: 'week' } },
    nextDay: { $dateAdd: { startDate: '$timestamp', unit: 'day', amount: 1 } },
    ageDays: {
      $dateDiff: { startDate: '$timestamp', endDate: '$$NOW', unit: 'day' }
    },
    parts: { $dateToParts: { date: '$timestamp' } }
  })
  .$match({ year: { $gte: 2025 }, hour: { $lt: 12 } })
  .toArray();
