// String operators
import { aggregate } from '../../../src';
import { Customer } from '../../schemas';

export const _pipeline = aggregate<Customer>()
  .$addFields({
    display: { $concat: ['$name', ' <', '$email', '>'] },
    upper: { $toUpper: '$name' },
    lower: { $toLower: '$email' },
    initials: { $substrCP: ['$name', 0, 1] },
    domain: { $arrayElemAt: [{ $split: ['$email', '@'] }, 1] },
    nameLength: { $strLenCP: '$name' },
    isCompanyMail: { $regexMatch: { input: '$email', regex: /@acme\.com$/ } },
    trimmed: { $trim: { input: '$name' } },
    replaced: {
      $replaceAll: { input: '$email', find: '@', replacement: ' at ' }
    },
    cmp: { $strcasecmp: ['$name', 'gnoom'] },
    idx: { $indexOfCP: ['$email', '@'] }
  })
  .$match({ isCompanyMail: true })
  .toArray();
