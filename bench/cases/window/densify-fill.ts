// $densify + $fill (gap filling for time series)
import { aggregate } from '../../../src';
import { Measurement } from '../../schemas';

export const _pipeline = aggregate<Measurement>()
  .$densify({
    field: 'timestamp',
    partitionByFields: ['sensorId'],
    range: { bounds: 'full', step: 1, unit: 'hour' }
  })
  .$fill({
    sortBy: { timestamp: 1 },
    partitionByFields: ['sensorId'],
    output: {
      temperature: { method: 'linear' },
      humidity: { method: 'locf' },
      battery: { value: 0 }
    }
  })
  .toArray();
