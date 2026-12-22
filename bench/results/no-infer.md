
# gnoom type-check benchmark: no-infer

2026-12-21T14:39:45.909Z · commit 2274daae37 (dirty) · TypeScript 6.0.2 · Node v24.22.1 · 5 iterations

Baseline (baseline/empty): 3.5ms, 731 instantiations, 691 types. "net" values below have the baseline subtracted.
Suite total (51 cases): 2783ms check time, 1,279,719 instantiations, 359,071 types.

## Where to focus

1. `src/stages/*` produces 51.9% of all types gnoom created across the suite (52,092), mostly from `$match`, `$lookup`, `$group`, `$sort`.
2. The types in `src/stages/*` are spread almost evenly over many declarations ($match 1,183, $lookup 1,112, $group 1,059, $sort 1,046, …). That is a fan-out: something instantiates *all* of them for every new type argument, not just the one that is used (every pipeline step creates a new `Aggregate<State>`, which maps over all stages in `AllStages`, src/stages/index.ts).
3. `PathLikeExpressionHelper` (src/expressions/path-like.expression.ts:9) created 3,478 types, 3.5% of all types gnoom created across the suite. Biggest contributors: pipelines/sales-report (243), pipelines/service-module (157), pipelines/long-chain (154).
4. `TypeScriptToMongoSyntax` (src/types/map-syntax.ts:12) created 2,147 types, 2.1% of all types gnoom created across the suite. Biggest contributors: pipelines/long-chain (246), pipelines/service-module (130), pipelines/customer-360 (116).
5. `DeepKeyof` (src/types/deep.ts:4) created 2,076 types, 2.1% of all types gnoom created across the suite. Biggest contributors: pipelines/sales-report (177), expressions/array (140), match/wide-schema (122).
6. Scaling: `array-nesting` grows worse than quadratic (~O(n^4.1)) in instantiations (depth ×5.0 → instantiations ×8.6). Most types in the largest variant come from `DeepKeyof`, `$all`, `ArrayOperators`.
7. Scaling: `pipeline-length` grows quadratic (~O(n^1.8)) in instantiations (stages ×8.0 → instantiations ×10.1). Most types in the largest variant come from `Simplify`, `TypeScriptToMongoSyntax`, `AggregateExpression`.
8. Limit: `pipeline-length` fails to type-check at stages = 48 (TS2589: Type instantiation is excessively deep and possibly infinite.); stages = 32 still works.
9. `.$match` accounts for 38.0% of the sampled check time across all cases (1116ms in 36 cases).
10. Case `pipelines/long-chain` alone accounts for 9.0% of all net instantiations in the suite (112,398, 193ms).
11. Slowest single expression: `{ c01: { $gt: 0 }, c22: true }` in expressions/many-fields:38 (113ms self time). Run `bench profile expressions/many-fields` for details.
12. 18.9% of all created types are intersections. Deeply intersected state types (e.g. `Merge`/`Simplify`/`&`) are re-normalized on every stage and can be flattened.

## Hot library areas (types created, all cases)

| area | types | share | main declarations |
| --- | ---: | ---: | --- |
| src/stages/* | 52,092 | 51.9% | $match (1.2k), $lookup (1.1k), $group (1.1k), $sort (1.0k) |
| src/expressions/* | 7,771 | 7.7% | PathLikeExpressionHelper (3.5k), AggregateExpression (1.1k), ConstantExpression (1.1k), Const (639) |
| src/query-predicates/* | 6,682 | 6.7% | NarrowProperties (972), QueryPredicate (821), QueryOperators (403), NarrowNe (370) |
| src/query-predicates/comparison/* | 3,807 | 3.8% | ComparisonOperators (423), $eq (423), $ne (423), $in (423) |
| src/types/deep.ts | 3,216 | 3.2% | DeepKeyof (2.1k), FromDeepEntry (398), DeepKeyofHelper (384), DeepType (348) |
| src/types/map-syntax.ts | 3,014 | 3.0% | TypeScriptToMongoSyntax (2.1k), TypeScriptParameterToMongoSyntax (458), TypeScriptParametersToMongoSyntax (236), MongoParametersToTypeScriptSyntax (173) |
| src/aggregate.ts | 2,646 | 2.6% | AggregateBase (1.2k), Aggregate (898), AggregatePipeline (354), aggregate (102) |
| src/types/simplify.ts | 2,056 | 2.0% | Simplify (2.1k) |
| src/types/aggregate-state.ts | 1,748 | 1.7% | AddStage (927), InitialState (264), SystemVariables (230), UnlessFinalized (204) |
| src/types/evaluate.ts | 1,674 | 1.7% | EvaluateFunctionLikeExpression (1.0k), EvaluateFunctionLikeExpressionHelper (611), FunctionSignature (34) |
| src/query-predicates/array/* | 1,329 | 1.3% | $all (435), $elemMatch (435), ArrayOperators (423), $size (36) |
| src/accumulators/* | 1,168 | 1.2% | Accumulators (151), $bottom (108), $bottomN (108), $top (108) |
| src/expressions/operators/array/* | 924 | 0.9% | ArrayOperators (38), $arrayElemAt (38), $arrayToObject (38), $concatArrays (38) |
| src/types/without-functions.ts | 910 | 0.9% | WithoutFunctions (910) |
| src/expressions/operators/date/* | 897 | 0.9% | DateOperators (38), $dateAdd (38), $dateDiff (38), $dateFromParts (38) |


## Hot library types (types created, all cases)

Which of gnoom's type declarations produce the most types. Usually the best place to optimize.

| # | declaration | location | types | share | top cases |
| ---: | --- | --- | ---: | ---: | --- |
| 1 | PathLikeExpressionHelper | src/expressions/path-like.expression.ts:9 | 3,478 | 3.5% | pipelines/sales-report, pipelines/service-module, pipelines/long-chain |
| 2 | TypeScriptToMongoSyntax | src/types/map-syntax.ts:12 | 2,147 | 2.1% | pipelines/long-chain, pipelines/service-module, pipelines/customer-360 |
| 3 | DeepKeyof | src/types/deep.ts:4 | 2,076 | 2.1% | pipelines/sales-report, expressions/array, match/wide-schema |
| 4 | Simplify | src/types/simplify.ts:1 | 2,056 | 2.0% | pipelines/long-chain, pipelines/service-module, pipelines/customer-360 |
| 5 | $match | src/stages/$match.ts:6 | 1,183 | 1.2% | pipelines/long-chain, pipelines/service-module, pipelines/customer-360 |
| 6 | AggregateBase | src/aggregate.ts:35 | 1,161 | 1.2% | pipelines/branching, pipelines/service-module, pipelines/long-chain |
| 7 | $lookup | src/stages/$lookup.ts:11 | 1,112 | 1.1% | pipelines/service-module, pipelines/long-chain, pipelines/customer-360 |
| 8 | AggregateExpression | src/expressions/expressions.ts:15 | 1,077 | 1.1% | pipelines/long-chain, pipelines/service-module, errors/late-error |
| 9 | ConstantExpression | src/expressions/constant.expression.ts:11 | 1,062 | 1.1% | pipelines/long-chain, pipelines/service-module, pipelines/customer-360 |
| 10 | $group | src/stages/$group.ts:13 | 1,059 | 1.1% | pipelines/long-chain, pipelines/service-module, facet/facet |
| 11 | $sort | src/stages/$sort.ts:6 | 1,046 | 1.0% | pipelines/long-chain, pipelines/service-module, pipelines/customer-360 |
| 12 | $unwind | src/stages/$unwind.ts:8 | 1,042 | 1.0% | pipelines/long-chain, pipelines/service-module, facet/facet |
| 13 | $project | src/stages/$project.ts:9 | 1,040 | 1.0% | pipelines/long-chain, pipelines/service-module, pipelines/customer-360 |
| 14 | EvaluateFunctionLikeExpression | src/types/evaluate.ts:10 | 1,029 | 1.0% | expressions/many-fields, pipelines/long-chain, pipelines/analytics-sessions |
| 15 | $limit | src/stages/$limit.ts:5 | 999 | 1.0% | pipelines/long-chain, pipelines/service-module, pipelines/customer-360 |
| 16 | $replaceRoot | src/stages/$replaceRoot.ts:12 | 999 | 1.0% | pipelines/long-chain, pipelines/service-module, pipelines/customer-360 |
| 17 | $count | src/stages/$count.ts:5 | 996 | 1.0% | pipelines/long-chain, pipelines/service-module, pipelines/customer-360 |
| 18 | $densify | src/stages/$densify.ts:10 | 995 | 1.0% | pipelines/long-chain, pipelines/service-module, pipelines/customer-360 |
| 19 | $unionWith | src/stages/$unionWith.ts:8 | 994 | 1.0% | pipelines/long-chain, pipelines/service-module, pipelines/customer-360 |
| 20 | $unset | src/stages/$unset.ts:5 | 993 | 1.0% | pipelines/long-chain, pipelines/service-module, pipelines/customer-360 |
| 21 | $graphLookup | src/stages/$graphLookup.ts:14 | 992 | 1.0% | pipelines/long-chain, pipelines/service-module, pipelines/customer-360 |
| 22 | $facet | src/stages/$facet.ts:7 | 991 | 1.0% | pipelines/long-chain, pipelines/service-module, pipelines/customer-360 |
| 23 | $setWindowFields | src/stages/$setWindowFields.ts:12 | 991 | 1.0% | pipelines/long-chain, pipelines/service-module, pipelines/customer-360 |
| 24 | $sortByCount | src/stages/$sortByCount.ts:9 | 991 | 1.0% | pipelines/long-chain, pipelines/service-module, pipelines/customer-360 |
| 25 | $bucket | src/stages/$bucket.ts:13 | 987 | 1.0% | pipelines/long-chain, pipelines/service-module, pipelines/customer-360 |


## Scaling

Generated cases at increasing size. Exponent ≈ 1 is linear, ≈ 2 quadratic (based on instantiations).

| family | parameter | instantiations | check time | exponent | verdict | limit |
| --- | --- | --- | --- | ---: | --- | --- |
| schema-width | fields 10/20/40/80/160 | 8.7k → 10.0k → 12.7k → 18.0k → 28.7k | 23.5ms → 25.9ms → 26.9ms → 31.4ms → 41.8ms | 1.00 | linear |  |
| schema-depth | depth 1/2/4/6/8 | 7.7k → 8.4k → 9.8k → 11.1k → 12.4k | 23.7ms → 24.1ms → 27.7ms → 26.3ms → 27.3ms | 0.99 | linear |  |
| array-nesting | depth 1/2/3/4/5 | 4.3k → 5.7k → 8.9k → 16.9k → 36.7k | 11.8ms → 13.9ms → 19.2ms → 33.0ms → 62.1ms | 4.08 | worse than quadratic |  |
| pipeline-length | stages 4/8/16/32 | 9.0k → 14.2k → 30.1k → 90.8k | 25.4ms → 32.4ms → 51.9ms → 97.5ms | 1.78 | quadratic | fails at 48 (TS2589) |
| addfields-width | fields 5/10/20/40/80 | 11.9k → 13.5k → 16.7k → 23.0k → 35.6k | 32.6ms → 39.0ms → 45.5ms → 67.8ms → 111ms | 1.00 | linear |  |
| group-accumulators | accumulators 2/4/8/16/32 | 6.6k → 10.0k → 11.8k → 12.3k → 13.2k | 21.1ms → 28.2ms → 32.5ms → 34.5ms → 37.4ms | -0.48 | sub-linear |  |
| literal-union | members 4/16/64/256 | 8.0k → 8.3k → 9.4k → 13.8k | 23.7ms → 24.3ms → 25.0ms → 31.3ms | 1.00 | linear |  |
| facet-width | facets 1/2/4/8/16 | 5.3k → 11.8k → 16.4k → 23.0k → 36.2k | 14.2ms → 28.8ms → 38.1ms → 45.5ms → 62.9ms | 0.76 | linear |  |


## Check time by pipeline method (sampled, all cases)

Self time of expressions, attributed to the pipeline method call they belong to.

| method | self time | share | cases |
| --- | ---: | ---: | ---: |
| .$match | 1116ms | 38.0% | 36 |
| .$addFields | 561ms | 19.1% | 20 |
| .toArray | 452ms | 15.4% | 48 |
| .$group | 232ms | 7.9% | 14 |
| (other) | 127ms | 4.3% | 45 |
| .$project | 85.5ms | 2.9% | 12 |
| .$sort | 83.7ms | 2.9% | 12 |
| .$lookup | 79.8ms | 2.7% | 6 |
| .$setWindowFields | 41.7ms | 1.4% | 2 |
| .$unwind | 38.9ms | 1.3% | 8 |
| .$facet | 35.7ms | 1.2% | 2 |
| .with | 19.3ms | 0.7% | 1 |
| aggregate() | 12.5ms | 0.4% | 7 |
| .$bucket | 9.6ms | 0.3% | 1 |
| .$replaceRoot | 9.4ms | 0.3% | 1 |
| .$densify | 6.7ms | 0.2% | 1 |
| .$fill | 6.5ms | 0.2% | 1 |
| .$unionWith | 6.5ms | 0.2% | 1 |
| .$bucketAuto | 2.5ms | 0.1% | 1 |
| .removeFromType | 1.9ms | 0.1% | 1 |


## Categories (net cost, excluding scaling cases)

| category | cases | avg net time | avg net inst. | total net time | total net inst. |
| --- | ---: | ---: | ---: | ---: | ---: |
| pipelines | 7 | 93.0ms | 46,343 | 651ms | 324,399 |
| expressions | 9 | 82.5ms | 37,629 | 742ms | 338,659 |
| facet | 2 | 49.1ms | 22,917 | 98.3ms | 45,833 |
| group | 5 | 55.0ms | 20,510 | 275ms | 102,552 |
| match | 9 | 34.4ms | 20,226 | 309ms | 182,032 |
| errors | 3 | 45.6ms | 19,628 | 137ms | 58,885 |
| lookup | 5 | 35.8ms | 18,204 | 179ms | 91,021 |
| reshape | 4 | 33.5ms | 16,276 | 134ms | 65,105 |
| window | 2 | 28.7ms | 11,165 | 57.5ms | 22,329 |
| schema | 5 | 4.8ms | 2,325 | 23.8ms | 11,623 |


## Hottest expressions (self time, sampled)

| case | expression | self |
| --- | --- | ---: |
| expressions/many-fields:38 | { c01: { $gt: 0 }, c22: true } | 113ms |
| expressions/array:42 | { itemCount: { $gt: 0 } } | 81.9ms |
| group/accumulators:37 | { orders: { $gte: 2 } } | 69.2ms |
| expressions/conditional:40 | { coupon: { $ne: 'none' } } | 67.4ms |
| expressions/nested:37 | .toArray() | 65.1ms |
| expressions/arithmetic:23 | { net: { $gt: 0 }, tax: { $lt: 100 } } | 61.7ms |
| group/expression-accumulators:27 | .toArray() | 52.4ms |
| expressions/string:21 | { isCompanyMail: true } | 49.6ms |
| expressions/date:20 | { year: { $gte: 2025 }, hour: { $lt: 12 } } | 39.6ms |
| expressions/type-conversion:18 | .toArray() | 31.8ms |
| window/set-window-fields:24 | { rank: { $lte: 10 } } | 31.2ms |
| expressions/many-fields:6 | { c01: { $add: ['$n01', '$n02'] }, c02: { $add: ['$n03', '$n04'] }, c… | 27.4ms |
| match/wide-schema:6 | { s01: 'a', n05: { $gt: 1 }, b03: true, d02: { $lt: new Date() }, o04… | 27.2ms |
| pipelines/customer-360:40 | { partitionBy: '$tier', sortBy: { 'stats.lifetimeValue': -1 }, output… | 26.5ms |
| group/compound-id:18 | { '_id.year': -1, '_id.month': -1, '_id.day': -1 } | 26.1ms |


## Slowest assignability checks

| case | source | target | time |
| --- | --- | --- | ---: |
| expressions/conditional | Object | Object | 15.2ms |
| expressions/conditional | Const<{ … }> @ expressions/const.ts:1 | Const<{ branches: Const<Const<{ case: boolean; then: unknown; }>[]>; default?: unknown; }> @ expressions/const.ts:1 | 15.2ms |
| expressions/conditional | Const<{ … }> @ expressions/const.ts:1 | { branches: Const<Const<{ case: boolean; then: unknown; }>[]>; default?: unknown; } @ expressions/operators/conditional/$switch.ts:10 | 15.1ms |
| expressions/conditional | { … } @ expressions/constant.expression.ts:29 | { branches: Const<Const<{ case: boolean; then: unknown; }>[]>; default?: unknown; } @ expressions/operators/conditional/$switch.ts:10 | 15.1ms |
| expressions/conditional | Const<Object> @ expressions/const.ts:1 | Const<Array<Const>> @ expressions/const.ts:1 | 14.1ms |
| facet/facet | { readonly results: (p: Aggregate<NestedPipelineState<{ _id: ObjectId; sku: string; name: string; d… | Specification<{ … }> @ stages/$facet.ts:11 | 12.2ms |
| expressions/array | Object | Object | 11.0ms |
| expressions/array | Const<{ … }> @ expressions/const.ts:1 | Const<{ input: unknown[]; as?: Const<string>; cond: boolean; limit?: number; }> @ expressions/const.ts:1 | 10.9ms |
| expressions/array | Const<{ … }> @ expressions/const.ts:1 | { input: unknown[]; as?: Const<string>; cond: boolean; limit?: number; } @ expressions/operators/array/$filter.ts:10 | 10.9ms |
| expressions/array | { … } @ expressions/constant.expression.ts:29 | { input: unknown[]; as?: Const<string>; cond: boolean; limit?: number; } @ expressions/operators/array/$filter.ts:10 | 10.8ms |


## Created types by kind (all cases)

object (generic instance) 24% · intersection 19% · string literal 15% · type parameter 11% · union 10% · object 10% · conditional 4% · indexed access 2% · template literal 1% · keyof 1%

## All cases

| case | check | ± | net check | instantiations | net inst. | types | relations | mem |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| baseline/empty | 3.5ms | 0.0ms | 0.0ms | 731 | 0 | 691 | 111 | 0.5MB |
| errors/late-error | 56.8ms | 2.8ms | 53.4ms | 23,582 | 22,851 | 8,600 | 2,144 | 9.0MB |
| errors/operator-arguments | 39.7ms | 0.2ms | 36.2ms | 17,621 | 16,890 | 5,144 | 1,699 | 5.4MB |
| errors/unknown-fields | 50.5ms | 1.6ms | 47.1ms | 19,875 | 19,144 | 4,144 | 2,113 | 3.2MB |
| expressions/arithmetic | 88.6ms | 0.9ms | 85.2ms | 34,528 | 33,797 | 12,716 | 4,896 | 13.9MB |
| expressions/array | 127ms | 1.0ms | 124ms | 50,069 | 49,338 | 15,274 | 12,258 | 17.6MB |
| expressions/conditional | 95.4ms | 3.3ms | 91.9ms | 35,602 | 34,871 | 11,247 | 5,813 | 13.5MB |
| expressions/date | 54.8ms | 1.6ms | 51.3ms | 22,548 | 21,817 | 8,306 | 2,490 | 9.6MB |
| expressions/many-fields | 162ms | 2.6ms | 159ms | 91,309 | 90,578 | 17,865 | 13,991 | 20.7MB |
| expressions/nested | 87.6ms | 4.5ms | 84.2ms | 31,368 | 30,637 | 11,276 | 4,183 | 13.7MB |
| expressions/string | 67.9ms | 1.1ms | 64.4ms | 27,843 | 27,112 | 9,914 | 3,676 | 11.4MB |
| expressions/type-conversion | 55.0ms | 4.3ms | 51.5ms | 37,367 | 36,636 | 6,441 | 1,756 | 6.3MB |
| expressions/variables | 34.9ms | 1.0ms | 31.4ms | 14,604 | 13,873 | 5,096 | 1,695 | 5.2MB |
| facet/bucket | 35.0ms | 3.2ms | 31.5ms | 11,770 | 11,039 | 5,749 | 1,352 | 5.7MB |
| facet/facet | 70.2ms | 1.4ms | 66.7ms | 35,525 | 34,794 | 10,637 | 3,611 | 11.1MB |
| group/accumulators | 106ms | 7.3ms | 102ms | 37,998 | 37,267 | 15,218 | 5,490 | 16.9MB |
| group/compound-id | 42.1ms | 1.9ms | 38.6ms | 15,969 | 15,238 | 7,213 | 1,743 | 7.8MB |
| group/expression-accumulators | 63.3ms | 1.4ms | 59.9ms | 23,335 | 22,604 | 10,189 | 2,731 | 11.2MB |
| group/multi-stage | 49.4ms | 2.6ms | 46.0ms | 17,826 | 17,095 | 7,963 | 1,962 | 8.3MB |
| group/simple | 31.7ms | 0.7ms | 28.2ms | 11,079 | 10,348 | 5,772 | 1,146 | 5.4MB |
| lookup/graph-lookup | 23.2ms | 0.7ms | 19.7ms | 8,491 | 7,760 | 4,083 | 858 | 3.8MB |
| lookup/local-foreign | 48.3ms | 0.5ms | 44.9ms | 24,950 | 24,219 | 5,974 | 3,237 | 5.4MB |
| lookup/nested | 63.0ms | 0.3ms | 59.6ms | 35,405 | 34,674 | 8,848 | 3,490 | 8.5MB |
| lookup/pipeline-let | 40.8ms | 2.7ms | 37.3ms | 18,250 | 17,519 | 5,070 | 1,289 | 4.6MB |
| lookup/union-with | 20.8ms | 1.7ms | 17.3ms | 7,580 | 6,849 | 3,461 | 525 | 2.8MB |
| match/comparison-operators | 30.4ms | 0.8ms | 27.0ms | 14,563 | 13,832 | 3,116 | 2,066 | 2.8MB |
| match/deep-paths | 42.8ms | 1.8ms | 39.3ms | 25,195 | 24,464 | 3,992 | 4,188 | 3.6MB |
| match/elem-match | 30.2ms | 0.6ms | 26.7ms | 15,750 | 15,019 | 3,183 | 2,607 | 2.8MB |
| match/equality | 12.4ms | 0.6ms | 9.0ms | 5,928 | 5,197 | 2,153 | 335 | 1.7MB |
| match/expr | 44.2ms | 1.5ms | 40.7ms | 19,497 | 18,766 | 4,021 | 2,383 | 4.3MB |
| match/logical | 25.8ms | 1.0ms | 22.4ms | 16,838 | 16,107 | 2,641 | 1,931 | 2.5MB |
| match/narrowing | 52.7ms | 1.5ms | 49.3ms | 25,997 | 25,266 | 6,178 | 2,602 | 5.8MB |
| match/wide-nested-schema | 32.8ms | 1.1ms | 29.4ms | 17,753 | 17,022 | 2,985 | 1,755 | 2.4MB |
| match/wide-schema | 69.0ms | 1.6ms | 65.6ms | 47,090 | 46,359 | 3,318 | 8,611 | 3.9MB |
| pipelines/analytics-sessions | 84.1ms | 1.9ms | 80.6ms | 34,224 | 33,493 | 14,172 | 3,275 | 16.0MB |
| pipelines/branching | 43.8ms | 1.8ms | 40.4ms | 23,408 | 22,677 | 5,865 | 2,203 | 4.9MB |
| pipelines/customer-360 | 128ms | 4.0ms | 124ms | 56,932 | 56,201 | 14,061 | 5,836 | 14.7MB |
| pipelines/long-chain | 196ms | 2.0ms | 193ms | 113,129 | 112,398 | 22,007 | 6,963 | 27.6MB |
| pipelines/sales-report | 98.3ms | 0.7ms | 94.9ms | 43,441 | 42,710 | 11,136 | 8,221 | 11.1MB |
| pipelines/service-module | 103ms | 4.1ms | 99.2ms | 48,858 | 48,127 | 12,274 | 4,815 | 11.7MB |
| pipelines/type-refinement | 21.9ms | 1.2ms | 18.4ms | 9,524 | 8,793 | 2,845 | 1,182 | 2.3MB |
| reshape/misc-stages | 29.6ms | 0.7ms | 26.2ms | 15,556 | 14,825 | 4,500 | 1,763 | 3.6MB |
| reshape/project | 32.4ms | 0.3ms | 28.9ms | 13,554 | 12,823 | 5,296 | 1,427 | 4.9MB |
| reshape/replace-root | 36.6ms | 1.1ms | 33.2ms | 13,634 | 12,903 | 5,996 | 1,175 | 5.7MB |
| reshape/unwind | 49.3ms | 0.9ms | 45.9ms | 25,285 | 24,554 | 7,043 | 2,764 | 6.6MB |
| scaling/addfields-width/10 | 39.0ms | 1.8ms | 35.5ms | 13,505 | 12,774 | 6,055 | 1,599 | 7.0MB |
| scaling/addfields-width/20 | 45.5ms | 0.1ms | 42.1ms | 16,659 | 15,928 | 6,923 | 2,327 | 8.2MB |
| scaling/addfields-width/40 | 67.8ms | 2.4ms | 64.3ms | 22,967 | 22,236 | 8,665 | 3,783 | 10.6MB |
| scaling/addfields-width/5 | 32.6ms | 1.5ms | 29.1ms | 11,928 | 11,197 | 5,621 | 1,235 | 6.3MB |
| scaling/addfields-width/80 | 111ms | 2.3ms | 107ms | 35,583 | 34,852 | 12,153 | 6,695 | 15.7MB |
| scaling/array-nesting/1 | 11.8ms | 0.1ms | 8.3ms | 4,270 | 3,539 | 1,851 | 573 | 1.5MB |
| scaling/array-nesting/2 | 13.9ms | 0.5ms | 10.4ms | 5,675 | 4,944 | 1,976 | 790 | 1.6MB |
| scaling/array-nesting/3 | 19.2ms | 0.3ms | 15.7ms | 8,922 | 8,191 | 2,130 | 1,460 | 1.9MB |
| scaling/array-nesting/4 | 33.0ms | 1.5ms | 29.5ms | 16,871 | 16,140 | 2,503 | 3,687 | 2.3MB |
| scaling/array-nesting/5 | 62.1ms | 1.9ms | 58.6ms | 36,719 | 35,988 | 3,083 | 11,623 | 3.3MB |
| scaling/facet-width/1 | 14.2ms | 0.3ms | 10.8ms | 5,301 | 4,570 | 2,449 | 594 | 2.2MB |
| scaling/facet-width/16 | 62.9ms | 2.2ms | 59.4ms | 36,175 | 35,444 | 8,275 | 5,301 | 8.9MB |
| scaling/facet-width/2 | 28.8ms | 0.5ms | 25.3ms | 11,850 | 11,119 | 5,271 | 1,325 | 5.2MB |
| scaling/facet-width/4 | 38.1ms | 2.0ms | 34.6ms | 16,420 | 15,689 | 6,220 | 2,040 | 6.1MB |
| scaling/facet-width/8 | 45.5ms | 1.7ms | 42.1ms | 23,005 | 22,274 | 6,905 | 3,127 | 7.1MB |
| scaling/group-accumulators/16 | 34.5ms | 0.9ms | 31.1ms | 12,258 | 11,527 | 6,187 | 1,396 | 6.6MB |
| scaling/group-accumulators/2 | 21.1ms | 0.5ms | 17.7ms | 6,596 | 5,865 | 3,900 | 643 | 4.0MB |
| scaling/group-accumulators/32 | 37.4ms | 2.0ms | 33.9ms | 13,202 | 12,471 | 6,283 | 1,412 | 6.7MB |
| scaling/group-accumulators/4 | 28.2ms | 0.2ms | 24.7ms | 9,952 | 9,221 | 5,229 | 1,250 | 5.6MB |
| scaling/group-accumulators/8 | 32.5ms | 1.0ms | 29.0ms | 11,786 | 11,055 | 6,139 | 1,388 | 6.6MB |
| scaling/literal-union/16 | 24.3ms | 1.2ms | 20.8ms | 8,280 | 7,549 | 4,615 | 665 | 4.3MB |
| scaling/literal-union/256 | 31.3ms | 0.7ms | 27.9ms | 13,800 | 13,069 | 5,095 | 2,105 | 4.6MB |
| scaling/literal-union/4 | 23.7ms | 1.0ms | 20.3ms | 8,004 | 7,273 | 4,591 | 593 | 4.3MB |
| scaling/literal-union/64 | 25.0ms | 0.0ms | 21.5ms | 9,384 | 8,653 | 4,711 | 953 | 4.4MB |
| scaling/pipeline-length/16 | 51.9ms | 4.3ms | 48.5ms | 30,073 | 29,342 | 6,766 | 1,037 | 7.8MB |
| scaling/pipeline-length/32 | 97.5ms | 5.2ms | 94.0ms | 90,837 | 90,106 | 9,682 | 1,685 | 12.3MB |
| scaling/pipeline-length/4 | 25.4ms | 1.0ms | 22.0ms | 8,986 | 8,255 | 4,621 | 635 | 4.6MB |
| scaling/pipeline-length/8 | 32.4ms | 0.8ms | 28.9ms | 14,163 | 13,432 | 5,332 | 761 | 5.7MB |
| scaling/schema-depth/1 | 23.7ms | 0.7ms | 20.2ms | 7,729 | 6,998 | 4,389 | 599 | 4.2MB |
| scaling/schema-depth/2 | 24.1ms | 0.7ms | 20.6ms | 8,445 | 7,714 | 4,430 | 630 | 4.2MB |
| scaling/schema-depth/4 | 27.7ms | 1.2ms | 24.2ms | 9,780 | 9,049 | 4,511 | 690 | 4.2MB |
| scaling/schema-depth/6 | 26.3ms | 0.3ms | 22.8ms | 11,100 | 10,369 | 4,591 | 750 | 4.3MB |
| scaling/schema-depth/8 | 27.3ms | 0.4ms | 23.9ms | 12,420 | 11,689 | 4,671 | 810 | 4.4MB |
| scaling/schema-width/10 | 23.5ms | 0.3ms | 20.1ms | 8,694 | 7,963 | 4,548 | 606 | 4.3MB |
| scaling/schema-width/160 | 41.8ms | 2.3ms | 38.4ms | 28,720 | 27,989 | 5,598 | 906 | 5.2MB |
| scaling/schema-width/20 | 25.9ms | 1.6ms | 22.5ms | 10,030 | 9,299 | 4,618 | 626 | 4.4MB |
| scaling/schema-width/40 | 26.9ms | 0.7ms | 23.5ms | 12,700 | 11,969 | 4,758 | 666 | 4.4MB |
| scaling/schema-width/80 | 31.4ms | 0.8ms | 28.0ms | 18,040 | 17,309 | 5,038 | 746 | 4.7MB |
| schema/deep | 4.0ms | 0.1ms | 0.6ms | 990 | 259 | 719 | 148 | 0.5MB |
| schema/nested-arrays | 8.0ms | 0.3ms | 4.5ms | 2,870 | 2,139 | 924 | 776 | 0.8MB |
| schema/order | 9.7ms | 0.9ms | 6.2ms | 3,172 | 2,441 | 1,021 | 903 | 0.9MB |
| schema/wide | 11.5ms | 0.3ms | 8.1ms | 5,058 | 4,327 | 1,111 | 1,500 | 1.1MB |
| schema/wide-nested | 7.9ms | 0.6ms | 4.4ms | 3,188 | 2,457 | 1,128 | 396 | 0.8MB |
| window/densify-fill | 17.1ms | 0.7ms | 13.6ms | 5,326 | 4,595 | 2,907 | 366 | 2.3MB |
| window/set-window-fields | 47.3ms | 1.9ms | 43.9ms | 18,465 | 17,734 | 8,279 | 1,970 | 8.7MB |

