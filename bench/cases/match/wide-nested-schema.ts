// $match against a wide schema with nested sub documents and arrays
import { aggregate } from '../../../src';
import { WideNested } from '../../schemas';

export const _pipeline = aggregate<WideNested>()
  .$match({
    'profile.lastName': 'Doe',
    'contact.address.country': 'AT',
    'contact.secondaryAddresses.city': 'Graz',
    'account.plan': { $in: ['pro', 'enterprise'] },
    'account.billing.invoices.paid': false,
    'settings.notifications.digest': 'weekly',
    'activity.devices.trusted': true,
    'metrics.churnRisk': { $gte: 0.8 },
    'audit.history.change': { $regex: /^plan/ }
  })
  .toArray();
