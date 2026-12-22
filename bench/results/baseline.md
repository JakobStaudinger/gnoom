
# gnoom type-check benchmark: baseline

2026-12-22T16:26:33.881Z · commit 966c2cff4b · TypeScript 6.0.2 · Node v24.21.0 · 5 iterations

Baseline (baseline/empty): 3.9ms, 733 instantiations, 697 types. "net" values below have the baseline subtracted.
Suite total (51 cases): 3771ms check time, 1,360,189 instantiations, 367,426 types.

## Where to focus

1. `src/stages/*` produces 51.2% of all types gnoom created across the suite (52,263), mostly from `$match`, `$lookup`, `$group`, `$sort`.
2. The types in `src/stages/*` are spread almost evenly over many declarations ($match 1,185, $lookup 1,114, $group 1,076, $sort 1,048, …). That is a fan-out: something instantiates *all* of them for every new type argument, not just the one that is used (every pipeline step creates a new `Aggregate<State>`, which maps over all stages in `AllStages`, src/stages/index.ts).
3. `PathLikeExpressionHelper` (src/expressions/path-like.expression.ts:9) created 3,586 types, 3.5% of all types gnoom created across the suite. Biggest contributors: pipelines/sales-report (249), pipelines/long-chain (217), pipelines/service-module (166).
4. `TypeScriptToMongoSyntax` (src/types/map-syntax.ts:12) created 2,147 types, 2.1% of all types gnoom created across the suite. Biggest contributors: pipelines/long-chain (246), pipelines/service-module (130), pipelines/customer-360 (116).
5. `Simplify` (src/types/simplify.ts:1) created 2,122 types, 2.1% of all types gnoom created across the suite. Biggest contributors: pipelines/long-chain (211), pipelines/service-module (159), pipelines/sales-report (127).
6. Scaling: `array-nesting` grows worse than quadratic (~O(n^4.1)) in instantiations (depth ×5.0 → instantiations ×8.7). Most types in the largest variant come from `DeepKeyof`, `$all`, `ArrayOperators`.
7. Scaling: `pipeline-length` grows quadratic (~O(n^1.8)) in instantiations (stages ×8.0 → instantiations ×11.2). Most types in the largest variant come from `Simplify`, `TypeScriptToMongoSyntax`, `PathLikeExpressionHelper`.
8. Limit: `pipeline-length` fails to type-check at stages = 48 (TS2589: Type instantiation is excessively deep and possibly infinite.); stages = 32 still works.
9. `.$match` accounts for 45.2% of the sampled check time across all cases (1693ms in 36 cases).
10. Case `pipelines/long-chain` alone accounts for 10.6% of all net instantiations in the suite (139,840, 277ms).
11. Slowest single expression: `.$match({ itemCount: { $gt: 0 } })` in expressions/array:42 (164ms self time). Run `bench profile expressions/array` for details.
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
| schema-width | fields 10/20/40/80/160 | 9.0k → 10.2k → 12.7k → 17.6k → 27.4k | 28.8ms → 28.9ms → 31.6ms → 37.6ms → 48.0ms | 1.00 | linear |  |
| schema-depth | depth 1/2/4/6/8 | 8.1k → 8.8k → 10.2k → 11.6k → 12.9k | 27.0ms → 27.9ms → 28.6ms → 30.2ms → 31.7ms | 0.99 | linear |  |
| array-nesting | depth 1/2/3/4/5 | 4.4k → 5.8k → 9.3k → 17.6k → 38.1k | 13.7ms → 15.7ms → 30.4ms → 52.9ms → 130ms | 4.05 | worse than quadratic |  |
| pipeline-length | stages 4/8/16/32 | 9.8k → 16.0k → 35.6k → 109.8k | 29.8ms → 39.7ms → 61.1ms → 131ms | 1.78 | quadratic | fails at 48 (TS2589) |
| addfields-width | fields 5/10/20/40/80 | 12.5k → 14.0k → 17.2k → 23.5k → 36.1k | 35.8ms → 42.6ms → 53.1ms → 73.8ms → 120ms | 1.00 | linear |  |
| group-accumulators | accumulators 2/4/8/16/32 | 7.1k → 10.5k → 12.3k → 12.8k → 13.7k | 24.3ms → 33.5ms → 36.6ms → 38.0ms → 41.3ms | -0.49 | sub-linear |  |
| literal-union | members 4/16/64/256 | 8.6k → 8.8k → 9.9k → 14.3k | 27.0ms → 28.2ms → 30.2ms → 37.3ms | 1.00 | linear |  |
| facet-width | facets 1/2/4/8/16 | 5.4k → 12.3k → 17.0k → 23.6k → 36.8k | 15.7ms → 34.2ms → 42.3ms → 51.2ms → 69.9ms | 0.74 | linear |  |


## Check time by pipeline method (sampled, all cases)

Self time of expressions, attributed to the pipeline method call they belong to.

| method | self time | share | cases |
| --- | ---: | ---: | ---: |
| .$match | 1693ms | 45.2% | 36 |
| .$addFields | 652ms | 17.4% | 20 |
| .toArray | 445ms | 11.9% | 50 |
| .$group | 270ms | 7.2% | 14 |
| (other) | 129ms | 3.5% | 47 |
| .$project | 118ms | 3.1% | 12 |
| .$lookup | 86.2ms | 2.3% | 6 |
| .$sort | 86.1ms | 2.3% | 13 |
| .$unwind | 67.2ms | 1.8% | 10 |
| .$setWindowFields | 50.6ms | 1.4% | 2 |
| .$facet | 33.5ms | 0.9% | 2 |
| .with | 29.4ms | 0.8% | 1 |
| aggregate() | 16.3ms | 0.4% | 8 |
| .$bucket | 12.8ms | 0.3% | 1 |
| .$replaceRoot | 10.8ms | 0.3% | 1 |
| .$densify | 9.4ms | 0.3% | 1 |
| .$fill | 8.2ms | 0.2% | 1 |
| .$graphLookup | 6.9ms | 0.2% | 1 |
| .$sortByCount | 5.4ms | 0.1% | 1 |
| .$unionWith | 2.5ms | 0.1% | 1 |


## Categories (net cost, excluding scaling cases)

| category | cases | avg net time | avg net inst. | total net time | total net inst. |
| --- | ---: | ---: | ---: | ---: | ---: |
| pipelines | 7 | 130ms | 52,347 | 908ms | 366,430 |
| expressions | 9 | 123ms | 38,808 | 1105ms | 349,274 |
| facet | 2 | 55.4ms | 23,768 | 111ms | 47,535 |
| match | 9 | 54.8ms | 21,335 | 493ms | 192,018 |
| group | 5 | 61.7ms | 21,272 | 309ms | 106,360 |
| errors | 3 | 55.0ms | 20,754 | 165ms | 62,262 |
| lookup | 5 | 45.3ms | 19,048 | 227ms | 95,238 |
| reshape | 4 | 42.1ms | 17,252 | 168ms | 69,006 |
| window | 2 | 31.6ms | 11,530 | 63.2ms | 23,060 |
| schema | 5 | 4.8ms | 2,325 | 23.9ms | 11,623 |


## Hottest expressions (self time, sampled)

| case | expression | self |
| --- | --- | ---: |
| expressions/array:42 | .$match({ itemCount: { $gt: 0 } }) | 164ms |
| expressions/many-fields:38 | { c01: { $gt: 0 }, c22: true } | 96.2ms |
| expressions/array:42 | { itemCount: { $gt: 0 } } | 76.2ms |
| group/accumulators:37 | { orders: { $gte: 2 } } | 71.6ms |
| expressions/many-fields:38 | .$match({ c01: { $gt: 0 }, c22: true }) | 69.6ms |
| pipelines/sales-report:37 | .$match({ 'customer.tier': { $in: ['gold', 'platinum'] } }) | 68.6ms |
| expressions/conditional:40 | { coupon: { $ne: 'none' } } | 61.6ms |
| expressions/arithmetic:23 | { net: { $gt: 0 }, tax: { $lt: 100 } } | 59.0ms |
| expressions/nested:37 | .toArray() | 58.5ms |
| match/wide-schema:6 | .$match({ s01: 'a', n05: { $gt: 1 }, b03: true, d02: { $lt: new Date(… | 52.5ms |
| expressions/string:21 | { isCompanyMail: true } | 46.8ms |
| match/wide-schema:15 | .$match({ $or: [{ s10: 'x' }, { n10: 3 }, { e03: 5 }] }) | 44.8ms |
| group/expression-accumulators:27 | .toArray() | 41.7ms |
| expressions/date:20 | { year: { $gte: 2025 }, hour: { $lt: 12 } } | 37.8ms |
| window/set-window-fields:24 | { rank: { $lte: 10 } } | 34.1ms |


## Slowest assignability checks

| case | source | target | time |
| --- | --- | --- | ---: |
| pipelines/branching | Aggregate<{ … }> @ aggregate.ts:71 | Aggregate<InitialState<{ … }>> @ aggregate.ts:71 | 16.3ms |
| expressions/conditional | Object | Object | 13.8ms |
| expressions/conditional | Const<{ … }> @ expressions/const.ts:1 | Const<{ branches: Const<Const<{ case: boolean; then: unknown; }>[]>; default?: unknown; }> @ expressions/const.ts:1 | 13.8ms |
| expressions/conditional | Const<{ … }> @ expressions/const.ts:1 | { branches: Const<Const<{ case: boolean; then: unknown; }>[]>; default?: unknown; } @ expressions/operators/conditional/$switch.ts:10 | 13.7ms |
| expressions/conditional | { … } @ expressions/constant.expression.ts:29 | { branches: Const<Const<{ case: boolean; then: unknown; }>[]>; default?: unknown; } @ expressions/operators/conditional/$switch.ts:10 | 13.7ms |
| expressions/conditional | Const<Object> @ expressions/const.ts:1 | Const<Array<Const>> @ expressions/const.ts:1 | 12.7ms |
| facet/facet | { readonly results: (p: Aggregate<NestedPipelineState<{ _id: ObjectId; sku: string; name: string; d… | Specification<{ … }> @ stages/$facet.ts:11 | 12.0ms |
| lookup/nested | { readonly from: "reviews"; readonly localField: "_id"; readonly foreignField: "productId"; readonl… | Specification<NestedPipelineState<{ … }, string, AnyObject>, { … }, AnyObject> @ stages/$lookup.ts:27 | 9.1ms |
| lookup/nested | { readonly from: "reviews"; readonly localField: "_id"; readonly foreignField: "productId"; readonl… | RequiredLookupSpecificationFields & { localField: "_id" \| "name" \| "createdAt" \| "categories" \| `ca… | 9.1ms |
| lookup/nested | { readonly from: "reviews"; readonly localField: "_id"; readonly foreignField: "productId"; readonl… | { localField: "_id" \| "name" \| "createdAt" \| "categories" \| `categories.${number}` \| "sku" \| "descr… @ stages/$lookup.ts:35 | 9.0ms |


## Created types by kind (all cases)

object (generic instance) 23% · intersection 19% · string literal 15% · type parameter 11% · union 10% · object 10% · conditional 4% · indexed access 2% · template literal 1% · keyof 1%

## All cases

| case | check | ± | net check | instantiations | net inst. | types | relations | mem |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| baseline/empty | 3.9ms | 0.1ms | 0.0ms | 733 | 0 | 697 | 111 | 0.5MB |
| errors/late-error | 72.1ms | 1.1ms | 68.2ms | 25,865 | 25,132 | 8,873 | 2,267 | 9.3MB |
| errors/operator-arguments | 46.6ms | 1.1ms | 42.7ms | 18,334 | 17,601 | 5,329 | 1,726 | 5.4MB |
| errors/unknown-fields | 58.0ms | 4.0ms | 54.1ms | 20,262 | 19,529 | 4,229 | 2,128 | 3.2MB |
| expressions/arithmetic | 106ms | 3.7ms | 102ms | 35,680 | 34,947 | 12,851 | 4,983 | 14.0MB |
| expressions/array | 309ms | 14.1ms | 306ms | 52,625 | 51,892 | 15,409 | 12,515 | 17.6MB |
| expressions/conditional | 117ms | 0.9ms | 113ms | 36,672 | 35,939 | 11,382 | 5,895 | 13.6MB |
| expressions/date | 59.6ms | 0.4ms | 55.7ms | 23,468 | 22,735 | 8,476 | 2,561 | 9.7MB |
| expressions/many-fields | 275ms | 10.2ms | 271ms | 93,389 | 92,656 | 18,000 | 14,199 | 20.9MB |
| expressions/nested | 94.3ms | 1.7ms | 90.4ms | 32,175 | 31,442 | 11,417 | 4,202 | 13.8MB |
| expressions/string | 81.0ms | 2.7ms | 77.1ms | 28,798 | 28,065 | 10,049 | 3,748 | 11.5MB |
| expressions/type-conversion | 57.7ms | 0.3ms | 53.8ms | 37,886 | 37,153 | 6,582 | 1,775 | 6.4MB |
| expressions/variables | 40.1ms | 0.3ms | 36.2ms | 15,178 | 14,445 | 5,272 | 1,726 | 5.2MB |
| facet/bucket | 35.9ms | 0.2ms | 32.0ms | 12,305 | 11,572 | 5,912 | 1,375 | 5.8MB |
| facet/facet | 82.7ms | 0.6ms | 78.8ms | 36,696 | 35,963 | 10,972 | 3,694 | 11.2MB |
| group/accumulators | 114ms | 0.9ms | 110ms | 38,973 | 38,240 | 15,375 | 5,546 | 17.0MB |
| group/compound-id | 47.5ms | 0.6ms | 43.6ms | 16,638 | 15,905 | 7,444 | 1,779 | 7.9MB |
| group/expression-accumulators | 72.7ms | 1.3ms | 68.8ms | 24,125 | 23,392 | 10,374 | 2,755 | 11.3MB |
| group/multi-stage | 57.2ms | 1.3ms | 53.4ms | 18,750 | 18,017 | 8,155 | 2,009 | 8.5MB |
| group/simple | 36.6ms | 0.3ms | 32.7ms | 11,539 | 10,806 | 5,929 | 1,176 | 5.4MB |
| lookup/graph-lookup | 28.8ms | 0.2ms | 24.9ms | 9,501 | 8,768 | 4,332 | 903 | 3.9MB |
| lookup/local-foreign | 70.1ms | 2.8ms | 66.2ms | 25,618 | 24,885 | 6,194 | 3,352 | 5.5MB |
| lookup/nested | 78.3ms | 2.8ms | 74.4ms | 36,321 | 35,588 | 9,220 | 3,570 | 8.6MB |
| lookup/pipeline-let | 46.3ms | 0.2ms | 42.4ms | 19,516 | 18,783 | 5,225 | 1,379 | 4.7MB |
| lookup/union-with | 22.5ms | 0.2ms | 18.6ms | 7,947 | 7,214 | 3,574 | 538 | 2.9MB |
| match/comparison-operators | 40.1ms | 3.0ms | 36.2ms | 15,336 | 14,603 | 3,114 | 2,114 | 2.8MB |
| match/deep-paths | 59.5ms | 3.3ms | 55.6ms | 26,211 | 25,478 | 3,987 | 4,329 | 3.6MB |
| match/elem-match | 42.5ms | 0.2ms | 38.6ms | 16,453 | 15,720 | 3,181 | 2,706 | 2.8MB |
| match/equality | 14.0ms | 0.1ms | 10.1ms | 6,133 | 5,400 | 2,144 | 343 | 1.7MB |
| match/expr | 60.9ms | 1.4ms | 57.0ms | 20,966 | 20,233 | 4,154 | 2,490 | 4.5MB |
| match/logical | 31.0ms | 0.5ms | 27.1ms | 17,244 | 16,511 | 2,642 | 1,988 | 2.5MB |
| match/narrowing | 67.0ms | 3.1ms | 63.1ms | 28,534 | 27,801 | 6,309 | 2,738 | 6.0MB |
| match/wide-nested-schema | 49.7ms | 0.8ms | 45.9ms | 18,432 | 17,699 | 2,986 | 1,849 | 2.4MB |
| match/wide-schema | 163ms | 2.4ms | 159ms | 49,306 | 48,573 | 3,316 | 8,764 | 4.0MB |
| pipelines/analytics-sessions | 100ms | 2.7ms | 96.2ms | 35,973 | 35,240 | 14,466 | 3,351 | 16.1MB |
| pipelines/branching | 56.6ms | 1.1ms | 52.7ms | 25,825 | 25,092 | 6,374 | 2,312 | 5.2MB |
| pipelines/customer-360 | 151ms | 0.4ms | 148ms | 59,941 | 59,208 | 14,294 | 6,076 | 14.9MB |
| pipelines/long-chain | 280ms | 0.3ms | 277ms | 140,573 | 139,840 | 22,573 | 7,622 | 28.4MB |
| pipelines/sales-report | 198ms | 11.4ms | 194ms | 47,146 | 46,413 | 11,891 | 8,508 | 11.4MB |
| pipelines/service-module | 117ms | 3.1ms | 113ms | 51,956 | 51,223 | 12,682 | 5,056 | 12.0MB |
| pipelines/type-refinement | 31.6ms | 0.7ms | 27.7ms | 10,147 | 9,414 | 2,849 | 1,270 | 2.3MB |
| reshape/misc-stages | 40.4ms | 4.3ms | 36.5ms | 16,809 | 16,076 | 4,706 | 1,854 | 3.7MB |
| reshape/project | 38.1ms | 0.2ms | 34.2ms | 14,016 | 13,283 | 5,398 | 1,454 | 5.0MB |
| reshape/replace-root | 42.7ms | 0.4ms | 38.8ms | 14,495 | 13,762 | 6,180 | 1,219 | 5.8MB |
| reshape/unwind | 62.9ms | 1.1ms | 59.0ms | 26,618 | 25,885 | 7,233 | 2,892 | 6.8MB |
| scaling/addfields-width/10 | 42.6ms | 0.9ms | 38.8ms | 14,041 | 13,308 | 6,196 | 1,618 | 7.0MB |
| scaling/addfields-width/20 | 53.1ms | 0.7ms | 49.2ms | 17,195 | 16,462 | 7,064 | 2,346 | 8.3MB |
| scaling/addfields-width/40 | 73.8ms | 1.5ms | 69.9ms | 23,503 | 22,770 | 8,806 | 3,802 | 10.7MB |
| scaling/addfields-width/5 | 35.8ms | 0.2ms | 32.0ms | 12,464 | 11,731 | 5,762 | 1,254 | 6.4MB |
| scaling/addfields-width/80 | 120ms | 1.7ms | 116ms | 36,119 | 35,386 | 12,294 | 6,714 | 15.9MB |
| scaling/array-nesting/1 | 13.7ms | 0.3ms | 9.8ms | 4,361 | 3,628 | 1,852 | 585 | 1.5MB |
| scaling/array-nesting/2 | 15.7ms | 0.1ms | 11.8ms | 5,850 | 5,117 | 1,977 | 814 | 1.6MB |
| scaling/array-nesting/3 | 30.4ms | 9.1ms | 26.5ms | 9,265 | 8,532 | 2,131 | 1,508 | 1.9MB |
| scaling/array-nesting/4 | 52.9ms | 5.4ms | 49.0ms | 17,550 | 16,817 | 2,504 | 3,783 | 2.3MB |
| scaling/array-nesting/5 | 130ms | 1.2ms | 126ms | 38,070 | 37,337 | 3,084 | 11,815 | 3.4MB |
| scaling/facet-width/1 | 15.7ms | 0.3ms | 11.8ms | 5,363 | 4,630 | 2,434 | 600 | 2.2MB |
| scaling/facet-width/16 | 69.9ms | 1.3ms | 66.1ms | 36,833 | 36,100 | 8,457 | 5,346 | 9.0MB |
| scaling/facet-width/2 | 34.2ms | 0.2ms | 30.4ms | 12,326 | 11,593 | 5,425 | 1,355 | 5.3MB |
| scaling/facet-width/4 | 42.3ms | 0.3ms | 38.4ms | 17,036 | 16,303 | 6,399 | 2,076 | 6.3MB |
| scaling/facet-width/8 | 51.2ms | 0.4ms | 47.3ms | 23,635 | 22,902 | 7,085 | 3,166 | 7.2MB |
| scaling/group-accumulators/16 | 38.0ms | 0.8ms | 34.2ms | 12,801 | 12,068 | 6,350 | 1,419 | 6.7MB |
| scaling/group-accumulators/2 | 24.3ms | 0.4ms | 20.4ms | 7,094 | 6,361 | 4,063 | 666 | 4.1MB |
| scaling/group-accumulators/32 | 41.3ms | 1.9ms | 37.4ms | 13,745 | 13,012 | 6,446 | 1,435 | 6.7MB |
| scaling/group-accumulators/4 | 33.5ms | 1.5ms | 29.6ms | 10,468 | 9,735 | 5,392 | 1,273 | 5.6MB |
| scaling/group-accumulators/8 | 36.6ms | 0.3ms | 32.7ms | 12,329 | 11,596 | 6,302 | 1,411 | 6.6MB |
| scaling/literal-union/16 | 28.2ms | 0.5ms | 24.3ms | 8,830 | 8,097 | 4,765 | 694 | 4.4MB |
| scaling/literal-union/256 | 37.3ms | 0.8ms | 33.4ms | 14,350 | 13,617 | 5,245 | 2,134 | 4.7MB |
| scaling/literal-union/4 | 27.0ms | 0.1ms | 23.1ms | 8,554 | 7,821 | 4,741 | 622 | 4.4MB |
| scaling/literal-union/64 | 30.2ms | 0.2ms | 26.3ms | 9,934 | 9,201 | 4,861 | 982 | 4.4MB |
| scaling/pipeline-length/16 | 61.1ms | 0.4ms | 57.2ms | 35,612 | 34,879 | 7,006 | 1,219 | 8.0MB |
| scaling/pipeline-length/32 | 131ms | 3.5ms | 127ms | 109,804 | 109,071 | 10,042 | 2,103 | 12.7MB |
| scaling/pipeline-length/4 | 29.8ms | 0.1ms | 25.9ms | 9,788 | 9,055 | 4,771 | 682 | 4.7MB |
| scaling/pipeline-length/8 | 39.7ms | 0.8ms | 35.8ms | 16,036 | 15,303 | 5,512 | 849 | 5.8MB |
| scaling/schema-depth/1 | 27.0ms | 1.0ms | 23.1ms | 8,110 | 7,377 | 4,521 | 628 | 4.2MB |
| scaling/schema-depth/2 | 27.9ms | 0.6ms | 24.0ms | 8,847 | 8,114 | 4,562 | 662 | 4.2MB |
| scaling/schema-depth/4 | 28.6ms | 0.2ms | 24.7ms | 10,224 | 9,491 | 4,643 | 728 | 4.3MB |
| scaling/schema-depth/6 | 30.2ms | 0.0ms | 26.4ms | 11,586 | 10,853 | 4,723 | 794 | 4.2MB |
| scaling/schema-depth/8 | 31.7ms | 0.2ms | 27.8ms | 12,948 | 12,215 | 4,803 | 860 | 4.4MB |
| scaling/schema-width/10 | 28.8ms | 1.3ms | 24.9ms | 9,016 | 8,283 | 4,680 | 638 | 4.3MB |
| scaling/schema-width/160 | 48.0ms | 0.6ms | 44.1ms | 27,392 | 26,659 | 5,730 | 1,088 | 5.2MB |
| scaling/schema-width/20 | 28.9ms | 0.1ms | 25.0ms | 10,242 | 9,509 | 4,750 | 668 | 4.4MB |
| scaling/schema-width/40 | 31.6ms | 0.5ms | 27.7ms | 12,692 | 11,959 | 4,890 | 728 | 4.5MB |
| scaling/schema-width/80 | 37.6ms | 0.1ms | 33.7ms | 17,592 | 16,859 | 5,170 | 848 | 4.7MB |
| schema/deep | 4.5ms | 0.0ms | 0.6ms | 992 | 259 | 725 | 148 | 0.6MB |
| schema/nested-arrays | 8.5ms | 0.1ms | 4.6ms | 2,872 | 2,139 | 930 | 776 | 0.9MB |
| schema/order | 9.6ms | 0.0ms | 5.7ms | 3,174 | 2,441 | 1,027 | 903 | 0.9MB |
| schema/wide | 12.6ms | 0.4ms | 8.8ms | 5,060 | 4,327 | 1,117 | 1,500 | 1.1MB |
| schema/wide-nested | 8.1ms | 0.1ms | 4.2ms | 3,190 | 2,457 | 1,134 | 396 | 0.8MB |
| window/densify-fill | 19.3ms | 0.5ms | 15.4ms | 5,394 | 4,661 | 3,025 | 386 | 2.4MB |
| window/set-window-fields | 51.7ms | 1.1ms | 47.8ms | 19,132 | 18,399 | 8,414 | 2,015 | 8.8MB |

