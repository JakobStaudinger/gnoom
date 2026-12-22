
# gnoom type-check benchmark: no-infer

2026-12-22T17:12:08.815Z · commit 966c2cff4b (dirty) · TypeScript 6.0.2 · Node v24.21.0 · 5 iterations

Baseline (baseline/empty): 3.9ms, 733 instantiations, 697 types. "net" values below have the baseline subtracted.
Suite total (51 cases): 3211ms check time, 1,334,866 instantiations, 367,709 types.

## Where to focus

1. `src/stages/*` produces 51.2% of all types gnoom created across the suite (52,263), mostly from `$match`, `$lookup`, `$group`, `$sort`.
2. The types in `src/stages/*` are spread almost evenly over many declarations ($match 1,185, $lookup 1,114, $group 1,076, $sort 1,048, …). That is a fan-out: something instantiates *all* of them for every new type argument, not just the one that is used (every pipeline step creates a new `Aggregate<State>`, which maps over all stages in `AllStages`, src/stages/index.ts).
3. `PathLikeExpressionHelper` (src/expressions/path-like.expression.ts:9) created 3,586 types, 3.5% of all types gnoom created across the suite. Biggest contributors: pipelines/sales-report (249), pipelines/long-chain (217), pipelines/service-module (166).
4. `TypeScriptToMongoSyntax` (src/types/map-syntax.ts:12) created 2,147 types, 2.1% of all types gnoom created across the suite. Biggest contributors: pipelines/long-chain (246), pipelines/service-module (130), pipelines/customer-360 (116).
5. `Simplify` (src/types/simplify.ts:1) created 2,122 types, 2.1% of all types gnoom created across the suite. Biggest contributors: pipelines/long-chain (211), pipelines/service-module (159), pipelines/sales-report (127).
6. Scaling: `array-nesting` grows worse than quadratic (~O(n^4.1)) in instantiations (depth ×5.0 → instantiations ×8.6). Most types in the largest variant come from `DeepKeyof`, `$all`, `ArrayOperators`.
7. Scaling: `pipeline-length` grows quadratic (~O(n^1.8)) in instantiations (stages ×8.0 → instantiations ×11.2). Most types in the largest variant come from `Simplify`, `TypeScriptToMongoSyntax`, `PathLikeExpressionHelper`.
8. Limit: `pipeline-length` fails to type-check at stages = 48 (TS2589: Type instantiation is excessively deep and possibly infinite.); stages = 32 still works.
9. `.$match` accounts for 36.2% of the sampled check time across all cases (1214ms in 36 cases).
10. Case `pipelines/long-chain` alone accounts for 10.5% of all net instantiations in the suite (136,815, 258ms).
11. Slowest single expression: `{ c01: { $gt: 0 }, c22: true }` in expressions/many-fields:38 (96.1ms self time). Run `bench profile expressions/many-fields` for details.
12. 19.3% of all created types are intersections. Deeply intersected state types (e.g. `Merge`/`Simplify`/`&`) are re-normalized on every stage and can be flattened.

## Hot library areas (types created, all cases)

| area | types | share | main declarations |
| --- | ---: | ---: | --- |
| src/stages/* | 52,263 | 51.2% | $match (1.2k), $lookup (1.1k), $group (1.1k), $sort (1.0k) |
| src/expressions/* | 8,947 | 8.8% | PathLikeExpressionHelper (3.6k), AggregateExpression (1.1k), ConstantExpression (1.1k), Const (639) |
| src/query-predicates/* | 6,687 | 6.5% | NarrowProperties (976), QueryPredicate (821), QueryOperators (403), NarrowNe (370) |
| src/query-predicates/comparison/* | 3,807 | 3.7% | ComparisonOperators (423), $eq (423), $ne (423), $in (423) |
| src/types/deep.ts | 3,274 | 3.2% | DeepKeyof (2.1k), FromDeepEntry (456), DeepKeyofHelper (384), DeepType (348) |
| src/types/map-syntax.ts | 3,046 | 3.0% | TypeScriptToMongoSyntax (2.1k), TypeScriptParameterToMongoSyntax (490), TypeScriptParametersToMongoSyntax (236), MongoParametersToTypeScriptSyntax (173) |
| src/aggregate.ts | 2,763 | 2.7% | AggregateBase (1.2k), Aggregate (909), AggregatePipeline (355), aggregate (102) |
| src/types/simplify.ts | 2,122 | 2.1% | Simplify (2.1k) |
| src/types/aggregate-state.ts | 1,857 | 1.8% | AddStage (927), AggregateState (435), InitialState (213), UnlessFinalized (204) |
| src/types/evaluate.ts | 1,674 | 1.6% | EvaluateFunctionLikeExpression (1.0k), EvaluateFunctionLikeExpressionHelper (611), FunctionSignature (34) |
| src/query-predicates/array/* | 1,329 | 1.3% | $all (435), $elemMatch (435), ArrayOperators (423), $size (36) |
| src/accumulators/* | 1,168 | 1.1% | Accumulators (151), $bottom (108), $bottomN (108), $top (108) |
| src/expressions/operators/array/* | 924 | 0.9% | ArrayOperators (38), $arrayElemAt (38), $arrayToObject (38), $concatArrays (38) |
| src/types/without-functions.ts | 910 | 0.9% | WithoutFunctions (910) |
| src/expressions/operators/date/* | 897 | 0.9% | DateOperators (38), $dateAdd (38), $dateDiff (38), $dateFromParts (38) |


## Hot library types (types created, all cases)

Which of gnoom's type declarations produce the most types. Usually the best place to optimize.

| # | declaration | location | types | share | top cases |
| ---: | --- | --- | ---: | ---: | --- |
| 1 | PathLikeExpressionHelper | src/expressions/path-like.expression.ts:9 | 3,586 | 3.5% | pipelines/sales-report, pipelines/long-chain, pipelines/service-module |
| 2 | TypeScriptToMongoSyntax | src/types/map-syntax.ts:12 | 2,147 | 2.1% | pipelines/long-chain, pipelines/service-module, pipelines/customer-360 |
| 3 | Simplify | src/types/simplify.ts:1 | 2,122 | 2.1% | pipelines/long-chain, pipelines/service-module, pipelines/sales-report |
| 4 | DeepKeyof | src/types/deep.ts:4 | 2,076 | 2.0% | pipelines/sales-report, expressions/array, match/wide-schema |
| 5 | AggregateBase | src/aggregate.ts:35 | 1,230 | 1.2% | pipelines/branching, pipelines/service-module, pipelines/long-chain |
| 6 | $match | src/stages/$match.ts:6 | 1,185 | 1.2% | pipelines/long-chain, pipelines/service-module, pipelines/customer-360 |
| 7 | AggregateExpression | src/expressions/expressions.ts:15 | 1,115 | 1.1% | pipelines/long-chain, pipelines/service-module, errors/late-error |
| 8 | $lookup | src/stages/$lookup.ts:11 | 1,114 | 1.1% | pipelines/service-module, pipelines/long-chain, pipelines/customer-360 |
| 9 | ConstantExpression | src/expressions/constant.expression.ts:11 | 1,100 | 1.1% | pipelines/long-chain, pipelines/service-module, pipelines/customer-360 |
| 10 | $group | src/stages/$group.ts:13 | 1,076 | 1.1% | pipelines/long-chain, pipelines/service-module, facet/facet |
| 11 | $sort | src/stages/$sort.ts:6 | 1,048 | 1.0% | pipelines/long-chain, pipelines/service-module, pipelines/customer-360 |
| 12 | $unwind | src/stages/$unwind.ts:8 | 1,044 | 1.0% | pipelines/long-chain, pipelines/service-module, facet/facet |
| 13 | $project | src/stages/$project.ts:9 | 1,042 | 1.0% | pipelines/long-chain, pipelines/service-module, pipelines/customer-360 |
| 14 | EvaluateFunctionLikeExpression | src/types/evaluate.ts:10 | 1,029 | 1.0% | expressions/many-fields, pipelines/long-chain, pipelines/analytics-sessions |
| 15 | $replaceRoot | src/stages/$replaceRoot.ts:12 | 1,002 | 1.0% | pipelines/long-chain, pipelines/service-module, pipelines/customer-360 |
| 16 | $limit | src/stages/$limit.ts:5 | 1,001 | 1.0% | pipelines/long-chain, pipelines/service-module, pipelines/customer-360 |
| 17 | $count | src/stages/$count.ts:5 | 998 | 1.0% | pipelines/long-chain, pipelines/service-module, pipelines/customer-360 |
| 18 | $densify | src/stages/$densify.ts:10 | 997 | 1.0% | pipelines/long-chain, pipelines/service-module, pipelines/customer-360 |
| 19 | $unionWith | src/stages/$unionWith.ts:8 | 996 | 1.0% | pipelines/long-chain, pipelines/service-module, pipelines/customer-360 |
| 20 | $sortByCount | src/stages/$sortByCount.ts:9 | 995 | 1.0% | pipelines/long-chain, pipelines/service-module, pipelines/customer-360 |
| 21 | $unset | src/stages/$unset.ts:5 | 995 | 1.0% | pipelines/long-chain, pipelines/service-module, pipelines/customer-360 |
| 22 | $graphLookup | src/stages/$graphLookup.ts:14 | 994 | 1.0% | pipelines/long-chain, pipelines/service-module, pipelines/customer-360 |
| 23 | $facet | src/stages/$facet.ts:7 | 993 | 1.0% | pipelines/long-chain, pipelines/service-module, pipelines/customer-360 |
| 24 | $setWindowFields | src/stages/$setWindowFields.ts:12 | 993 | 1.0% | pipelines/long-chain, pipelines/service-module, pipelines/customer-360 |
| 25 | $bucket | src/stages/$bucket.ts:13 | 989 | 1.0% | pipelines/long-chain, pipelines/service-module, pipelines/customer-360 |


## Scaling

Generated cases at increasing size. Exponent ≈ 1 is linear, ≈ 2 quadratic (based on instantiations).

| family | parameter | instantiations | check time | exponent | verdict | limit |
| --- | --- | --- | --- | ---: | --- | --- |
| schema-width | fields 10/20/40/80/160 | 8.9k → 10.1k → 12.4k → 17.0k → 26.2k | 27.4ms → 28.9ms → 31.5ms → 36.0ms → 45.3ms | 1.00 | linear |  |
| schema-depth | depth 1/2/4/6/8 | 8.0k → 8.8k → 10.1k → 11.4k → 12.7k | 27.3ms → 27.6ms → 29.1ms → 32.7ms → 32.0ms | 0.99 | linear |  |
| array-nesting | depth 1/2/3/4/5 | 4.3k → 5.7k → 8.9k → 16.9k → 36.7k | 13.9ms → 16.2ms → 21.8ms → 34.3ms → 67.2ms | 4.08 | worse than quadratic |  |
| pipeline-length | stages 4/8/16/32 | 9.7k → 15.7k → 34.9k → 107.9k | 30.1ms → 39.4ms → 61.4ms → 127ms | 1.79 | quadratic | fails at 48 (TS2589) |
| addfields-width | fields 5/10/20/40/80 | 12.5k → 14.0k → 17.2k → 23.5k → 36.1k | 36.3ms → 42.3ms → 52.7ms → 72.3ms → 121ms | 1.00 | linear |  |
| group-accumulators | accumulators 2/4/8/16/32 | 7.1k → 10.5k → 12.3k → 12.8k → 13.7k | 24.7ms → 33.0ms → 36.7ms → 38.9ms → 40.7ms | -0.49 | sub-linear |  |
| literal-union | members 4/16/64/256 | 8.5k → 8.7k → 9.8k → 14.3k | 27.4ms → 27.5ms → 30.7ms → 38.3ms | 1.00 | linear |  |
| facet-width | facets 1/2/4/8/16 | 5.3k → 12.3k → 17.0k → 23.6k → 36.8k | 16.0ms → 34.3ms → 42.7ms → 52.6ms → 70.0ms | 0.74 | linear |  |


## Check time by pipeline method (sampled, all cases)

Self time of expressions, attributed to the pipeline method call they belong to.

| method | self time | share | cases |
| --- | ---: | ---: | ---: |
| .$match | 1214ms | 36.2% | 36 |
| .$addFields | 684ms | 20.4% | 20 |
| .toArray | 491ms | 14.6% | 51 |
| .$group | 292ms | 8.7% | 15 |
| (other) | 126ms | 3.8% | 48 |
| .$project | 124ms | 3.7% | 12 |
| .$sort | 78.5ms | 2.3% | 12 |
| .$lookup | 77.7ms | 2.3% | 5 |
| .$setWindowFields | 47.6ms | 1.4% | 2 |
| .$unwind | 41.1ms | 1.2% | 6 |
| .$facet | 36.1ms | 1.1% | 2 |
| .with | 24.9ms | 0.7% | 1 |
| aggregate() | 18.1ms | 0.5% | 9 |
| .$replaceRoot | 15.3ms | 0.5% | 1 |
| .$bucket | 12.7ms | 0.4% | 1 |
| .$sortByCount | 11.4ms | 0.3% | 2 |
| .$densify | 9.7ms | 0.3% | 1 |
| .$skip | 9.3ms | 0.3% | 1 |
| .$graphLookup | 8.7ms | 0.3% | 1 |
| .$fill | 8.3ms | 0.2% | 1 |


## Categories (net cost, excluding scaling cases)

| category | cases | avg net time | avg net inst. | total net time | total net inst. |
| --- | ---: | ---: | ---: | ---: | ---: |
| pipelines | 7 | 112ms | 51,158 | 781ms | 358,104 |
| expressions | 9 | 94.1ms | 38,301 | 847ms | 344,705 |
| facet | 2 | 56.2ms | 23,659 | 112ms | 47,317 |
| group | 5 | 61.4ms | 21,194 | 307ms | 105,972 |
| errors | 3 | 52.9ms | 20,580 | 159ms | 61,740 |
| match | 9 | 38.5ms | 20,422 | 346ms | 183,797 |
| lookup | 5 | 42.1ms | 18,743 | 211ms | 93,715 |
| reshape | 4 | 39.8ms | 16,908 | 159ms | 67,633 |
| window | 2 | 32.2ms | 11,439 | 64.4ms | 22,877 |
| schema | 5 | 5.0ms | 2,325 | 24.9ms | 11,623 |


## Hottest expressions (self time, sampled)

| case | expression | self |
| --- | --- | ---: |
| expressions/many-fields:38 | { c01: { $gt: 0 }, c22: true } | 96.1ms |
| expressions/array:42 | { itemCount: { $gt: 0 } } | 79.2ms |
| group/accumulators:37 | { orders: { $gte: 2 } } | 72.7ms |
| expressions/conditional:40 | { coupon: { $ne: 'none' } } | 64.6ms |
| expressions/nested:37 | .toArray() | 63.6ms |
| expressions/arithmetic:23 | { net: { $gt: 0 }, tax: { $lt: 100 } } | 61.0ms |
| expressions/string:21 | { isCompanyMail: true } | 48.6ms |
| group/expression-accumulators:27 | .toArray() | 41.6ms |
| expressions/date:20 | { year: { $gte: 2025 }, hour: { $lt: 12 } } | 39.4ms |
| expressions/array:42 | { $gt: 0 } | 35.0ms |
| window/set-window-fields:24 | { rank: { $lte: 10 } } | 34.2ms |
| expressions/type-conversion:18 | .toArray() | 30.2ms |
| group/accumulators:6 | { _id: '$customerId', orders: { $sum: 1 }, revenue: { $sum: '$payment… | 30.1ms |
| match/wide-schema:6 | { s01: 'a', n05: { $gt: 1 }, b03: true, d02: { $lt: new Date() }, o04… | 28.3ms |
| pipelines/customer-360:40 | { partitionBy: '$tier', sortBy: { 'stats.lifetimeValue': -1 }, output… | 27.8ms |


## Slowest assignability checks

| case | source | target | time |
| --- | --- | --- | ---: |
| expressions/conditional | Object | Object | 14.7ms |
| expressions/conditional | Const<{ … }> @ expressions/const.ts:1 | Const<{ branches: Const<Const<{ case: boolean; then: unknown; }>[]>; default?: unknown; }> @ expressions/const.ts:1 | 14.6ms |
| expressions/conditional | Const<{ … }> @ expressions/const.ts:1 | { branches: Const<Const<{ case: boolean; then: unknown; }>[]>; default?: unknown; } @ expressions/operators/conditional/$switch.ts:10 | 14.6ms |
| expressions/conditional | { … } @ expressions/constant.expression.ts:29 | { branches: Const<Const<{ case: boolean; then: unknown; }>[]>; default?: unknown; } @ expressions/operators/conditional/$switch.ts:10 | 14.6ms |
| expressions/conditional | Const<Object> @ expressions/const.ts:1 | Const<Array<Const>> @ expressions/const.ts:1 | 13.6ms |
| facet/facet | { readonly results: (p: Aggregate<NestedPipelineState<{ _id: ObjectId; sku: string; name: string; d… | Specification<{ … }> @ stages/$facet.ts:11 | 12.1ms |
| pipelines/branching | Aggregate<{ … }> @ aggregate.ts:71 | Aggregate<InitialState<{ … }>> @ aggregate.ts:71 | 11.7ms |
| expressions/array | Object | Object | 9.4ms |
| expressions/array | Const<{ … }> @ expressions/const.ts:1 | Const<{ input: unknown[]; as?: Const<string>; cond: boolean; limit?: number; }> @ expressions/const.ts:1 | 9.4ms |
| expressions/array | Const<{ … }> @ expressions/const.ts:1 | { input: unknown[]; as?: Const<string>; cond: boolean; limit?: number; } @ expressions/operators/array/$filter.ts:10 | 9.3ms |


## Created types by kind (all cases)

object (generic instance) 23% · intersection 19% · string literal 15% · type parameter 11% · union 10% · object 10% · conditional 4% · indexed access 2% · template literal 1% · keyof 1%

## All cases

| case | check | ± | net check | instantiations | net inst. | types | relations | mem |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| baseline/empty | 3.9ms | 0.0ms | 0.0ms | 733 | 0 | 697 | 111 | 0.5MB |
| errors/late-error | 66.1ms | 2.1ms | 62.1ms | 25,451 | 24,718 | 8,878 | 2,208 | 9.2MB |
| errors/operator-arguments | 47.1ms | 0.8ms | 43.2ms | 18,334 | 17,601 | 5,329 | 1,726 | 5.5MB |
| errors/unknown-fields | 57.2ms | 2.0ms | 53.3ms | 20,154 | 19,421 | 4,242 | 2,128 | 3.3MB |
| expressions/arithmetic | 101ms | 0.7ms | 96.9ms | 35,201 | 34,468 | 12,856 | 4,915 | 14.0MB |
| expressions/array | 149ms | 6.2ms | 145ms | 50,958 | 50,225 | 15,414 | 12,277 | 17.6MB |
| expressions/conditional | 112ms | 1.8ms | 108ms | 36,230 | 35,497 | 11,387 | 5,832 | 13.6MB |
| expressions/date | 60.6ms | 0.7ms | 56.7ms | 23,185 | 22,452 | 8,481 | 2,521 | 9.7MB |
| expressions/many-fields | 188ms | 2.5ms | 185ms | 92,063 | 91,330 | 18,005 | 14,010 | 20.9MB |
| expressions/nested | 94.8ms | 0.3ms | 90.9ms | 32,175 | 31,442 | 11,417 | 4,202 | 13.8MB |
| expressions/string | 77.5ms | 1.2ms | 73.6ms | 28,426 | 27,693 | 10,054 | 3,695 | 11.5MB |
| expressions/type-conversion | 58.6ms | 2.7ms | 54.7ms | 37,886 | 37,153 | 6,582 | 1,775 | 6.4MB |
| expressions/variables | 40.5ms | 0.6ms | 36.6ms | 15,178 | 14,445 | 5,272 | 1,726 | 5.2MB |
| facet/bucket | 36.1ms | 0.5ms | 32.2ms | 12,305 | 11,572 | 5,912 | 1,375 | 5.8MB |
| facet/facet | 84.0ms | 2.3ms | 80.1ms | 36,478 | 35,745 | 10,977 | 3,663 | 11.2MB |
| group/accumulators | 114ms | 0.1ms | 110ms | 38,741 | 38,008 | 15,380 | 5,513 | 17.0MB |
| group/compound-id | 47.7ms | 0.6ms | 43.8ms | 16,638 | 15,905 | 7,444 | 1,779 | 7.9MB |
| group/expression-accumulators | 73.1ms | 1.2ms | 69.2ms | 24,125 | 23,392 | 10,374 | 2,755 | 11.3MB |
| group/multi-stage | 54.8ms | 1.7ms | 50.9ms | 18,644 | 17,911 | 8,160 | 1,994 | 8.4MB |
| group/simple | 37.0ms | 0.2ms | 33.1ms | 11,489 | 10,756 | 5,934 | 1,169 | 5.4MB |
| lookup/graph-lookup | 29.3ms | 0.5ms | 25.4ms | 9,501 | 8,768 | 4,332 | 903 | 3.9MB |
| lookup/local-foreign | 55.8ms | 0.5ms | 51.9ms | 24,945 | 24,212 | 6,199 | 3,256 | 5.5MB |
| lookup/nested | 76.0ms | 0.5ms | 72.1ms | 35,914 | 35,181 | 9,225 | 3,512 | 8.6MB |
| lookup/pipeline-let | 45.7ms | 1.6ms | 41.7ms | 19,073 | 18,340 | 5,233 | 1,316 | 4.7MB |
| lookup/union-with | 23.3ms | 0.4ms | 19.4ms | 7,947 | 7,214 | 3,574 | 538 | 2.9MB |
| match/comparison-operators | 34.9ms | 0.6ms | 31.0ms | 14,567 | 13,834 | 3,122 | 2,066 | 2.8MB |
| match/deep-paths | 49.8ms | 1.0ms | 45.9ms | 25,203 | 24,470 | 3,998 | 4,188 | 3.6MB |
| match/elem-match | 36.7ms | 1.6ms | 32.8ms | 15,756 | 15,023 | 3,189 | 2,607 | 2.8MB |
| match/equality | 14.1ms | 0.0ms | 10.2ms | 5,932 | 5,199 | 2,159 | 335 | 1.7MB |
| match/expr | 53.4ms | 0.7ms | 49.5ms | 20,346 | 19,613 | 4,162 | 2,402 | 4.4MB |
| match/logical | 28.8ms | 0.5ms | 24.9ms | 16,842 | 16,109 | 2,647 | 1,931 | 2.5MB |
| match/narrowing | 56.7ms | 1.2ms | 52.8ms | 26,897 | 26,164 | 6,323 | 2,623 | 5.9MB |
| match/wide-nested-schema | 35.4ms | 2.2ms | 31.5ms | 17,757 | 17,024 | 2,991 | 1,755 | 2.4MB |
| match/wide-schema | 71.5ms | 0.4ms | 67.6ms | 47,094 | 46,361 | 3,324 | 8,611 | 3.9MB |
| pipelines/analytics-sessions | 97.7ms | 0.5ms | 93.8ms | 35,816 | 35,083 | 14,471 | 3,329 | 16.1MB |
| pipelines/branching | 54.8ms | 0.4ms | 50.9ms | 25,418 | 24,685 | 6,379 | 2,254 | 5.2MB |
| pipelines/customer-360 | 140ms | 5.8ms | 136ms | 58,598 | 57,865 | 14,307 | 5,885 | 14.9MB |
| pipelines/long-chain | 262ms | 1.2ms | 258ms | 137,548 | 136,815 | 22,599 | 7,191 | 28.3MB |
| pipelines/sales-report | 116ms | 2.7ms | 112ms | 45,553 | 44,820 | 11,899 | 8,281 | 11.4MB |
| pipelines/service-module | 113ms | 1.4ms | 109ms | 50,770 | 50,037 | 12,701 | 4,888 | 11.9MB |
| pipelines/type-refinement | 24.9ms | 0.2ms | 21.0ms | 9,532 | 8,799 | 2,857 | 1,183 | 2.3MB |
| reshape/misc-stages | 36.2ms | 0.4ms | 32.3ms | 16,402 | 15,669 | 4,711 | 1,796 | 3.7MB |
| reshape/project | 38.3ms | 0.4ms | 34.3ms | 13,929 | 13,196 | 5,403 | 1,442 | 5.0MB |
| reshape/replace-root | 43.4ms | 0.7ms | 39.5ms | 14,346 | 13,613 | 6,188 | 1,198 | 5.8MB |
| reshape/unwind | 57.2ms | 1.0ms | 53.3ms | 25,888 | 25,155 | 7,241 | 2,788 | 6.7MB |
| scaling/addfields-width/10 | 42.3ms | 0.3ms | 38.3ms | 14,041 | 13,308 | 6,196 | 1,618 | 7.0MB |
| scaling/addfields-width/20 | 52.7ms | 0.5ms | 48.8ms | 17,195 | 16,462 | 7,064 | 2,346 | 8.3MB |
| scaling/addfields-width/40 | 72.3ms | 1.2ms | 68.4ms | 23,503 | 22,770 | 8,806 | 3,802 | 10.7MB |
| scaling/addfields-width/5 | 36.3ms | 0.7ms | 32.4ms | 12,464 | 11,731 | 5,762 | 1,254 | 6.4MB |
| scaling/addfields-width/80 | 121ms | 1.5ms | 117ms | 36,119 | 35,386 | 12,294 | 6,714 | 16.0MB |
| scaling/array-nesting/1 | 13.9ms | 0.5ms | 10.0ms | 4,274 | 3,541 | 1,857 | 573 | 1.6MB |
| scaling/array-nesting/2 | 16.2ms | 0.9ms | 12.3ms | 5,679 | 4,946 | 1,982 | 790 | 1.6MB |
| scaling/array-nesting/3 | 21.8ms | 0.5ms | 17.9ms | 8,926 | 8,193 | 2,136 | 1,460 | 1.9MB |
| scaling/array-nesting/4 | 34.3ms | 0.7ms | 30.3ms | 16,875 | 16,142 | 2,509 | 3,687 | 2.3MB |
| scaling/array-nesting/5 | 67.2ms | 1.0ms | 63.3ms | 36,723 | 35,990 | 3,089 | 11,623 | 3.3MB |
| scaling/facet-width/1 | 16.0ms | 0.2ms | 12.1ms | 5,306 | 4,573 | 2,439 | 592 | 2.2MB |
| scaling/facet-width/16 | 70.0ms | 0.8ms | 66.1ms | 36,779 | 36,046 | 8,468 | 5,338 | 9.0MB |
| scaling/facet-width/2 | 34.3ms | 0.4ms | 30.4ms | 12,269 | 11,536 | 5,430 | 1,347 | 5.3MB |
| scaling/facet-width/4 | 42.7ms | 0.4ms | 38.7ms | 16,979 | 16,246 | 6,404 | 2,068 | 6.2MB |
| scaling/facet-width/8 | 52.6ms | 0.3ms | 48.7ms | 23,579 | 22,846 | 7,092 | 3,158 | 7.2MB |
| scaling/group-accumulators/16 | 38.9ms | 1.0ms | 35.0ms | 12,801 | 12,068 | 6,350 | 1,419 | 6.7MB |
| scaling/group-accumulators/2 | 24.7ms | 0.7ms | 20.7ms | 7,094 | 6,361 | 4,063 | 666 | 4.1MB |
| scaling/group-accumulators/32 | 40.7ms | 1.1ms | 36.8ms | 13,745 | 13,012 | 6,446 | 1,435 | 6.7MB |
| scaling/group-accumulators/4 | 33.0ms | 0.1ms | 29.1ms | 10,468 | 9,735 | 5,392 | 1,273 | 5.7MB |
| scaling/group-accumulators/8 | 36.7ms | 0.1ms | 32.8ms | 12,329 | 11,596 | 6,302 | 1,411 | 6.6MB |
| scaling/literal-union/16 | 27.5ms | 0.2ms | 23.6ms | 8,730 | 7,997 | 4,773 | 687 | 4.4MB |
| scaling/literal-union/256 | 38.3ms | 0.9ms | 34.4ms | 14,250 | 13,517 | 5,253 | 2,127 | 4.7MB |
| scaling/literal-union/4 | 27.4ms | 0.4ms | 23.5ms | 8,454 | 7,721 | 4,749 | 615 | 4.4MB |
| scaling/literal-union/64 | 30.7ms | 0.5ms | 26.8ms | 9,834 | 9,101 | 4,869 | 975 | 4.4MB |
| scaling/pipeline-length/16 | 61.4ms | 1.2ms | 57.5ms | 34,904 | 34,171 | 7,032 | 1,119 | 8.0MB |
| scaling/pipeline-length/32 | 127ms | 0.9ms | 123ms | 107,940 | 107,207 | 10,092 | 1,839 | 12.7MB |
| scaling/pipeline-length/4 | 30.1ms | 0.4ms | 26.2ms | 9,653 | 8,920 | 4,779 | 663 | 4.7MB |
| scaling/pipeline-length/8 | 39.4ms | 0.6ms | 35.5ms | 15,738 | 15,005 | 5,526 | 807 | 5.8MB |
| scaling/schema-depth/1 | 27.3ms | 0.1ms | 23.4ms | 8,037 | 7,304 | 4,526 | 618 | 4.2MB |
| scaling/schema-depth/2 | 27.6ms | 0.1ms | 23.7ms | 8,753 | 8,020 | 4,567 | 649 | 4.2MB |
| scaling/schema-depth/4 | 29.1ms | 0.2ms | 25.2ms | 10,088 | 9,355 | 4,648 | 709 | 4.3MB |
| scaling/schema-depth/6 | 32.7ms | 2.0ms | 28.8ms | 11,408 | 10,675 | 4,728 | 769 | 4.3MB |
| scaling/schema-depth/8 | 32.0ms | 0.3ms | 28.1ms | 12,728 | 11,995 | 4,808 | 829 | 4.4MB |
| scaling/schema-width/10 | 27.4ms | 0.1ms | 23.5ms | 8,920 | 8,187 | 4,685 | 625 | 4.3MB |
| scaling/schema-width/160 | 45.3ms | 1.4ms | 41.4ms | 26,246 | 25,513 | 5,735 | 925 | 5.2MB |
| scaling/schema-width/20 | 28.9ms | 0.1ms | 25.0ms | 10,076 | 9,343 | 4,755 | 645 | 4.4MB |
| scaling/schema-width/40 | 31.5ms | 0.5ms | 27.6ms | 12,386 | 11,653 | 4,895 | 685 | 4.5MB |
| scaling/schema-width/80 | 36.0ms | 0.1ms | 32.1ms | 17,006 | 16,273 | 5,175 | 765 | 4.7MB |
| schema/deep | 4.8ms | 0.1ms | 0.9ms | 992 | 259 | 725 | 148 | 0.5MB |
| schema/nested-arrays | 8.7ms | 0.0ms | 4.8ms | 2,872 | 2,139 | 930 | 776 | 0.9MB |
| schema/order | 9.8ms | 0.1ms | 5.9ms | 3,174 | 2,441 | 1,027 | 903 | 0.9MB |
| schema/wide | 13.0ms | 0.3ms | 9.1ms | 5,060 | 4,327 | 1,117 | 1,500 | 1.1MB |
| schema/wide-nested | 8.1ms | 0.1ms | 4.2ms | 3,190 | 2,457 | 1,134 | 396 | 0.8MB |
| window/densify-fill | 19.6ms | 0.2ms | 15.7ms | 5,394 | 4,661 | 3,025 | 386 | 2.4MB |
| window/set-window-fields | 52.5ms | 1.5ms | 48.6ms | 18,949 | 18,216 | 8,419 | 1,989 | 8.8MB |

