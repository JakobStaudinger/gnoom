// A single $addFields with many computed fields
import { aggregate } from '../../../src';
import { Wide } from '../../schemas';

export const _pipeline = aggregate<Wide>()
  .$addFields({
    c01: { $add: ['$n01', '$n02'] },
    c02: { $add: ['$n03', '$n04'] },
    c03: { $multiply: ['$n05', '$n06'] },
    c04: { $subtract: ['$n07', '$n08'] },
    c05: { $divide: ['$n09', '$n10'] },
    c06: { $concat: ['$s01', '$s02'] },
    c07: { $concat: ['$s03', '$s04', '$s05'] },
    c08: { $toUpper: '$s06' },
    c09: { $toLower: '$s07' },
    c10: { $strLenCP: '$s08' },
    c11: { $and: ['$b01', '$b02'] },
    c12: { $or: ['$b03', '$b04'] },
    c13: { $not: ['$b05'] },
    c14: { $year: '$d01' },
    c15: { $month: '$d02' },
    c16: { $dayOfMonth: '$d03' },
    c17: { $ifNull: ['$o01', 'n/a'] },
    c18: { $ifNull: ['$o04', 0] },
    c19: { $size: '$a01' },
    c20: { $size: '$a02' },
    c21: { $cond: ['$b06', '$n11', '$n12'] },
    c22: { $eq: ['$e01', 'a'] },
    c23: { $gt: ['$n13', '$n14'] },
    c24: { $max: ['$n01', '$n15'] },
    c25: { $min: ['$n02', '$n14'] },
    c26: { $abs: '$n03' },
    c27: { $round: '$n04' },
    c28: { $in: ['$s09', '$a01'] },
    c29: { $arrayElemAt: ['$a02', 0] },
    c30: { $toString: '$n05' }
  })
  .$match({ c01: { $gt: 0 }, c22: true })
  .toArray();
