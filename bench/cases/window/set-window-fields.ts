// $setWindowFields with a variety of window operators and windows
import { aggregate } from '../../../src';
import { Measurement } from '../../schemas';

export const _pipeline = aggregate<Measurement>()
  .$setWindowFields({
    partitionBy: '$sensorId',
    sortBy: { timestamp: 1 },
    output: {
      rank: { $rank: {} },
      denseRank: { $denseRank: {} },
      docNumber: { $documentNumber: {} },
      // NOTE: `window: {...}` is currently reported as an unknown window operator
      movingAvg: { $avg: '$battery' },
      runningMax: { $max: '$battery' },
      sum24h: { $sum: '$battery' },
      previous: { $shift: { output: '$battery', by: -1, default: null } },
      filledTemp: { $locf: '$temperature' },
      linearBattery: { $linearFill: '$battery' },
      ema: { $expMovingAvg: { input: '$battery', N: 3 } },
      firstReading: { $first: '$timestamp' }
    }
  })
  .$match({ rank: { $lte: 10 } })
  .toArray();
