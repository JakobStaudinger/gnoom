// Group -> group (re-aggregation of aggregated data)
import { aggregate } from '../../../src';
import { Measurement } from '../../schemas';

export const _pipeline = aggregate<Measurement>()
  .$match({ temperature: { $ne: null } })
  .$group({
    _id: {
      sensor: '$sensorId',
      day: { $dateTrunc: { date: '$timestamp', unit: 'day' } }
    },
    avgTemp: { $avg: '$temperature' },
    maxTemp: { $max: '$temperature' },
    samples: { $sum: 1 },
    site: { $first: '$location.site' }
  })
  .$group({
    _id: '$site',
    sensors: { $addToSet: '$_id.sensor' },
    hottestDay: { $max: '$maxTemp' },
    avgOfAvgs: { $avg: '$avgTemp' },
    totalSamples: { $sum: '$samples' }
  })
  .$sort({ hottestDay: -1 })
  .toArray();
