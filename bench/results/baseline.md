
# gnoom type-check benchmark: baseline

2026-12-21T11:27:42.530Z · commit 2274daae37 · TypeScript 6.0.2 · Node v24.22.1 · 5 iterations

Baseline (baseline/empty): 3.5ms, 731 instantiations, 691 types. "net" values below have the baseline subtracted.
Suite total (51 cases): 3160ms check time, 1,305,042 instantiations, 358,788 types.

## Where to focus

1. `src/stages/*` produces 51.9% of all types gnoom created across the suite (52,092), mostly from `$match`, `$lookup`, `$group`, `$sort`.
2. The types in `src/stages/*` are spread almost evenly over many declarations ($match 1,183, $lookup 1,112, $group 1,059, $sort 1,046, …). That is a fan-out: something instantiates *all* of them for every new type argument, not just the one that is used (every pipeline step creates a new `Aggregate<State>`, which maps over all stages in `AllStages`, src/stages/index.ts).
3. `PathLikeExpressionHelper` (src/expressions/path-like.expression.ts:9) created 3,478 types, 3.5% of all types gnoom created across the suite. Biggest contributors: pipelines/sales-report (243), pipelines/service-module (157), pipelines/long-chain (154).
4. `TypeScriptToMongoSyntax` (src/types/map-syntax.ts:12) created 2,147 types, 2.1% of all types gnoom created across the suite. Biggest contributors: pipelines/long-chain (246), pipelines/service-module (130), pipelines/customer-360 (116).
5. `DeepKeyof` (src/types/deep.ts:4) created 2,076 types, 2.1% of all types gnoom created across the suite. Biggest contributors: pipelines/sales-report (177), expressions/array (140), match/wide-schema (122).
6. Scaling: `array-nesting` grows worse than quadratic (~O(n^4.1)) in instantiations (depth ×5.0 → instantiations ×8.7). Most types in the largest variant come from `DeepKeyof`, `$all`, `ArrayOperators`.
7. Scaling: `pipeline-length` grows quadratic (~O(n^1.8)) in instantiations (stages ×8.0 → instantiations ×10.2). Most types in the largest variant come from `Simplify`, `TypeScriptToMongoSyntax`, `AggregateExpression`.
8. Limit: `pipeline-length` fails to type-check at stages = 48 (TS2589: Type instantiation is excessively deep and possibly infinite.); stages = 32 still works.
9. `.$match` accounts for 45.0% of the sampled check time across all cases (1411ms in 35 cases).
10. Case `pipelines/long-chain` alone accounts for 9.1% of all net instantiations in the suite (115,423, 219ms).
11. Slowest single expression: `.$match({ itemCount: { $gt: 0 } })` in expressions/array:42 (130ms self time). Run `bench profile expressions/array` for details.
12. 18.8% of all created types are intersections. Deeply intersected state types (e.g. `Merge`/`Simplify`/`&`) are re-normalized on every stage and can be flattened.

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
| schema-width | fields 10/20/40/80/160 | 8.8k → 10.2k → 13.0k → 18.6k → 29.9k | 23.7ms → 25.0ms → 26.9ms → 32.3ms → 41.5ms | 1.00 | linear |  |
| schema-depth | depth 1/2/4/6/8 | 7.8k → 8.5k → 9.9k → 11.3k → 12.6k | 23.5ms → 23.8ms → 24.9ms → 26.5ms → 28.1ms | 0.99 | linear |  |
| array-nesting | depth 1/2/3/4/5 | 4.4k → 5.8k → 9.3k → 17.5k → 38.1k | 11.9ms → 14.7ms → 24.5ms → 43.8ms → 113ms | 4.05 | worse than quadratic |  |
| pipeline-length | stages 4/8/16/32 | 9.1k → 14.5k → 30.8k → 92.7k | 25.7ms → 32.5ms → 48.3ms → 97.3ms | 1.77 | quadratic | fails at 48 (TS2589) |
| addfields-width | fields 5/10/20/40/80 | 11.9k → 13.5k → 16.7k → 23.0k → 35.6k | 31.3ms → 37.4ms → 46.5ms → 65.7ms → 108ms | 1.00 | linear |  |
| group-accumulators | accumulators 2/4/8/16/32 | 6.6k → 10.0k → 11.8k → 12.3k → 13.2k | 21.0ms → 28.5ms → 31.8ms → 32.8ms → 35.8ms | -0.48 | sub-linear |  |
| literal-union | members 4/16/64/256 | 8.1k → 8.4k → 9.5k → 13.9k | 23.2ms → 23.4ms → 25.9ms → 32.0ms | 1.00 | linear |  |
| facet-width | facets 1/2/4/8/16 | 5.4k → 11.9k → 16.5k → 23.1k → 36.2k | 13.8ms → 29.2ms → 37.0ms → 45.0ms → 62.7ms | 0.76 | linear |  |


## Check time by pipeline method (sampled, all cases)

Self time of expressions, attributed to the pipeline method call they belong to.

| method | self time | share | cases |
| --- | ---: | ---: | ---: |
| .$match | 1411ms | 45.0% | 35 |
| .$addFields | 524ms | 16.7% | 21 |
| .toArray | 403ms | 12.9% | 49 |
| .$group | 210ms | 6.7% | 14 |
| (other) | 130ms | 4.1% | 46 |
| .$project | 82.8ms | 2.6% | 12 |
| .$sort | 82.4ms | 2.6% | 14 |
| .$lookup | 74.2ms | 2.4% | 6 |
| .$unwind | 48.5ms | 1.5% | 8 |
| .$setWindowFields | 43.9ms | 1.4% | 2 |
| .$facet | 29.5ms | 0.9% | 2 |
| .with | 21.6ms | 0.7% | 1 |
| aggregate() | 17.6ms | 0.6% | 10 |
| .$bucket | 10.3ms | 0.3% | 1 |
| .$densify | 8.4ms | 0.3% | 1 |
| .$replaceRoot | 7.0ms | 0.2% | 1 |
| .$graphLookup | 6.9ms | 0.2% | 1 |
| .$unionWith | 6.6ms | 0.2% | 1 |
| .$fill | 6.4ms | 0.2% | 1 |
| .$limit | 3.6ms | 0.1% | 7 |


## Categories (net cost, excluding scaling cases)

| category | cases | avg net time | avg net inst. | total net time | total net inst. |
| --- | ---: | ---: | ---: | ---: | ---: |
| pipelines | 7 | 104ms | 47,532 | 731ms | 332,725 |
| expressions | 9 | 103ms | 38,136 | 924ms | 343,228 |
| facet | 2 | 47.5ms | 23,026 | 95.0ms | 46,051 |
| match | 9 | 46.4ms | 21,139 | 417ms | 190,253 |
| group | 5 | 53.1ms | 20,588 | 266ms | 102,940 |
| errors | 3 | 45.5ms | 19,802 | 137ms | 59,407 |
| lookup | 5 | 38.6ms | 18,509 | 193ms | 92,544 |
| reshape | 4 | 35.6ms | 16,620 | 142ms | 66,478 |
| window | 2 | 27.1ms | 11,256 | 54.1ms | 22,512 |
| schema | 5 | 4.5ms | 2,325 | 22.4ms | 11,623 |


## Hottest expressions (self time, sampled)

| case | expression | self |
| --- | --- | ---: |
| expressions/array:42 | .$match({ itemCount: { $gt: 0 } }) | 130ms |
| expressions/many-fields:38 | { c01: { $gt: 0 }, c22: true } | 87.2ms |
| expressions/array:42 | { itemCount: { $gt: 0 } } | 66.2ms |
| group/accumulators:37 | { orders: { $gte: 2 } } | 64.7ms |
| expressions/conditional:40 | { coupon: { $ne: 'none' } } | 57.3ms |
| expressions/nested:37 | .toArray() | 57.1ms |
| expressions/many-fields:38 | .$match({ c01: { $gt: 0 }, c22: true }) | 54.9ms |
| expressions/arithmetic:23 | { net: { $gt: 0 }, tax: { $lt: 100 } } | 53.7ms |
| pipelines/sales-report:37 | .$match({ 'customer.tier': { $in: ['gold', 'platinum'] } }) | 53.1ms |
| expressions/string:21 | { isCompanyMail: true } | 44.2ms |
| match/wide-schema:6 | .$match({ s01: 'a', n05: { $gt: 1 }, b03: true, d02: { $lt: new Date(… | 41.8ms |
| group/expression-accumulators:27 | .toArray() | 38.5ms |
| expressions/date:20 | { year: { $gte: 2025 }, hour: { $lt: 12 } } | 35.3ms |
| match/wide-schema:15 | .$match({ $or: [{ s10: 'x' }, { n10: 3 }, { e03: 5 }] }) | 34.6ms |
| window/set-window-fields:24 | { rank: { $lte: 10 } } | 30.2ms |


## Slowest assignability checks

| case | source | target | time |
| --- | --- | --- | ---: |
| expressions/conditional | Object | Object | 13.0ms |
| expressions/conditional | Const<{ … }> @ expressions/const.ts:1 | Const<{ branches: Const<Const<{ case: boolean; then: unknown; }>[]>; default?: unknown; }> @ expressions/const.ts:1 | 12.9ms |
| expressions/conditional | Const<{ … }> @ expressions/const.ts:1 | { branches: Const<Const<{ case: boolean; then: unknown; }>[]>; default?: unknown; } @ expressions/operators/conditional/$switch.ts:10 | 12.9ms |
| expressions/conditional | { … } @ expressions/constant.expression.ts:29 | { branches: Const<Const<{ case: boolean; then: unknown; }>[]>; default?: unknown; } @ expressions/operators/conditional/$switch.ts:10 | 12.9ms |
| expressions/conditional | Const<Object> @ expressions/const.ts:1 | Const<Array<Const>> @ expressions/const.ts:1 | 12.0ms |
| facet/facet | { readonly results: (p: Aggregate<NestedPipelineState<{ _id: ObjectId; sku: string; name: string; d… | Specification<{ … }> @ stages/$facet.ts:11 | 11.2ms |
| pipelines/branching | Aggregate<{ … }> @ aggregate.ts:63 | Aggregate<InitialState<{ … }>> @ aggregate.ts:63 | 9.7ms |
| lookup/nested | { readonly from: "reviews"; readonly localField: "_id"; readonly foreignField: "productId"; readonl… | Specification<NestedPipelineState<{ … }, string, AnyObject>, { … }, AnyObject> @ stages/$lookup.ts:27 | 8.1ms |
| lookup/nested | { readonly from: "reviews"; readonly localField: "_id"; readonly foreignField: "productId"; readonl… | RequiredLookupSpecificationFields & { localField: "_id" \| "name" \| "createdAt" \| "categories" \| `ca… | 8.0ms |
| lookup/nested | { readonly from: "reviews"; readonly localField: "_id"; readonly foreignField: "productId"; readonl… | { localField: "_id" \| "name" \| "createdAt" \| "categories" \| `categories.${number}` \| "sku" \| "descr… @ stages/$lookup.ts:35 | 7.9ms |


## Created types by kind (all cases)

object (generic instance) 24% · intersection 19% · string literal 15% · type parameter 11% · union 10% · object 10% · conditional 4% · indexed access 2% · template literal 1% · keyof 1%

## All cases

| case | check | ± | net check | instantiations | net inst. | types | relations | mem |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| baseline/empty | 3.5ms | 0.1ms | 0.0ms | 731 | 0 | 691 | 111 | 0.5MB |
| errors/late-error | 60.8ms | 1.3ms | 57.3ms | 23,996 | 23,265 | 8,595 | 2,203 | 9.1MB |
| errors/operator-arguments | 40.2ms | 0.5ms | 36.7ms | 17,621 | 16,890 | 5,144 | 1,699 | 5.3MB |
| errors/unknown-fields | 46.1ms | 2.3ms | 42.6ms | 19,983 | 19,252 | 4,131 | 2,113 | 3.2MB |
| expressions/arithmetic | 92.1ms | 2.7ms | 88.6ms | 35,007 | 34,276 | 12,711 | 4,964 | 13.9MB |
| expressions/array | 249ms | 6.8ms | 246ms | 51,736 | 51,005 | 15,269 | 12,496 | 17.6MB |
| expressions/conditional | 102ms | 0.1ms | 98.5ms | 36,044 | 35,313 | 11,242 | 5,876 | 13.6MB |
| expressions/date | 52.3ms | 0.1ms | 48.8ms | 22,831 | 22,100 | 8,301 | 2,530 | 9.6MB |
| expressions/many-fields | 220ms | 3.8ms | 217ms | 92,635 | 91,904 | 17,860 | 14,180 | 20.8MB |
| expressions/nested | 83.0ms | 1.3ms | 79.5ms | 31,368 | 30,637 | 11,276 | 4,183 | 13.7MB |
| expressions/string | 72.1ms | 2.2ms | 68.6ms | 28,215 | 27,484 | 9,909 | 3,729 | 11.5MB |
| expressions/type-conversion | 50.0ms | 0.4ms | 46.5ms | 37,367 | 36,636 | 6,441 | 1,756 | 6.3MB |
| expressions/variables | 34.4ms | 0.2ms | 30.9ms | 14,604 | 13,873 | 5,096 | 1,695 | 5.2MB |
| facet/bucket | 31.7ms | 0.6ms | 28.2ms | 11,770 | 11,039 | 5,749 | 1,352 | 5.7MB |
| facet/facet | 70.4ms | 0.5ms | 66.9ms | 35,743 | 35,012 | 10,632 | 3,642 | 11.1MB |
| group/accumulators | 99.4ms | 1.0ms | 95.9ms | 38,230 | 37,499 | 15,213 | 5,523 | 16.9MB |
| group/compound-id | 41.1ms | 0.4ms | 37.6ms | 15,969 | 15,238 | 7,213 | 1,743 | 7.8MB |
| group/expression-accumulators | 63.8ms | 0.1ms | 60.3ms | 23,335 | 22,604 | 10,189 | 2,731 | 11.2MB |
| group/multi-stage | 47.7ms | 0.5ms | 44.2ms | 17,932 | 17,201 | 7,958 | 1,977 | 8.3MB |
| group/simple | 31.3ms | 0.2ms | 27.8ms | 11,129 | 10,398 | 5,767 | 1,153 | 5.4MB |
| lookup/graph-lookup | 23.5ms | 0.3ms | 20.0ms | 8,491 | 7,760 | 4,083 | 858 | 3.8MB |
| lookup/local-foreign | 60.9ms | 0.5ms | 57.4ms | 25,623 | 24,892 | 5,969 | 3,333 | 5.4MB |
| lookup/nested | 66.8ms | 0.5ms | 63.2ms | 35,812 | 35,081 | 8,843 | 3,548 | 8.5MB |
| lookup/pipeline-let | 39.7ms | 0.6ms | 36.2ms | 18,693 | 17,962 | 5,062 | 1,352 | 4.6MB |
| lookup/union-with | 19.5ms | 0.2ms | 16.0ms | 7,580 | 6,849 | 3,461 | 525 | 2.8MB |
| match/comparison-operators | 33.7ms | 2.2ms | 30.2ms | 15,332 | 14,601 | 3,108 | 2,114 | 2.8MB |
| match/deep-paths | 52.0ms | 5.5ms | 48.5ms | 26,203 | 25,472 | 3,981 | 4,329 | 3.6MB |
| match/elem-match | 37.8ms | 1.1ms | 34.3ms | 16,447 | 15,716 | 3,175 | 2,706 | 2.8MB |
| match/equality | 12.1ms | 0.0ms | 8.6ms | 6,129 | 5,398 | 2,138 | 343 | 1.7MB |
| match/expr | 51.7ms | 0.5ms | 48.2ms | 20,117 | 19,386 | 4,013 | 2,471 | 4.4MB |
| match/logical | 28.8ms | 1.9ms | 25.3ms | 17,240 | 16,509 | 2,636 | 1,988 | 2.5MB |
| match/narrowing | 57.1ms | 2.0ms | 53.6ms | 27,634 | 26,903 | 6,164 | 2,717 | 5.9MB |
| match/wide-nested-schema | 41.9ms | 0.7ms | 38.4ms | 18,428 | 17,697 | 2,980 | 1,849 | 2.4MB |
| match/wide-schema | 134ms | 1.3ms | 130ms | 49,302 | 48,571 | 3,310 | 8,764 | 4.0MB |
| pipelines/analytics-sessions | 84.9ms | 1.6ms | 81.4ms | 34,381 | 33,650 | 14,167 | 3,297 | 16.0MB |
| pipelines/branching | 50.1ms | 3.1ms | 46.6ms | 23,815 | 23,084 | 5,860 | 2,261 | 4.9MB |
| pipelines/customer-360 | 127ms | 1.3ms | 123ms | 58,275 | 57,544 | 14,048 | 6,027 | 14.7MB |
| pipelines/long-chain | 222ms | 0.9ms | 219ms | 116,154 | 115,423 | 21,981 | 7,394 | 27.7MB |
| pipelines/sales-report | 146ms | 1.1ms | 142ms | 45,034 | 44,303 | 11,128 | 8,448 | 11.1MB |
| pipelines/service-module | 99.4ms | 0.8ms | 95.9ms | 50,044 | 49,313 | 12,255 | 4,983 | 11.8MB |
| pipelines/type-refinement | 26.3ms | 2.4ms | 22.8ms | 10,139 | 9,408 | 2,837 | 1,269 | 2.3MB |
| reshape/misc-stages | 31.8ms | 1.1ms | 28.3ms | 15,963 | 15,232 | 4,495 | 1,821 | 3.6MB |
| reshape/project | 33.1ms | 0.5ms | 29.6ms | 13,641 | 12,910 | 5,291 | 1,439 | 4.9MB |
| reshape/replace-root | 36.9ms | 0.7ms | 33.4ms | 13,783 | 13,052 | 5,988 | 1,196 | 5.7MB |
| reshape/unwind | 54.7ms | 1.6ms | 51.2ms | 26,015 | 25,284 | 7,035 | 2,868 | 6.7MB |
| scaling/addfields-width/10 | 37.4ms | 1.2ms | 33.9ms | 13,505 | 12,774 | 6,055 | 1,599 | 7.0MB |
| scaling/addfields-width/20 | 46.5ms | 0.8ms | 43.0ms | 16,659 | 15,928 | 6,923 | 2,327 | 8.2MB |
| scaling/addfields-width/40 | 65.7ms | 0.4ms | 62.2ms | 22,967 | 22,236 | 8,665 | 3,783 | 10.6MB |
| scaling/addfields-width/5 | 31.3ms | 0.3ms | 27.8ms | 11,928 | 11,197 | 5,621 | 1,235 | 6.3MB |
| scaling/addfields-width/80 | 108ms | 1.6ms | 105ms | 35,583 | 34,852 | 12,153 | 6,695 | 15.7MB |
| scaling/array-nesting/1 | 11.9ms | 0.4ms | 8.4ms | 4,357 | 3,626 | 1,846 | 585 | 1.5MB |
| scaling/array-nesting/2 | 14.7ms | 0.3ms | 11.2ms | 5,846 | 5,115 | 1,971 | 814 | 1.6MB |
| scaling/array-nesting/3 | 24.5ms | 1.1ms | 21.0ms | 9,261 | 8,530 | 2,125 | 1,508 | 1.9MB |
| scaling/array-nesting/4 | 43.8ms | 1.1ms | 40.3ms | 17,546 | 16,815 | 2,498 | 3,783 | 2.3MB |
| scaling/array-nesting/5 | 113ms | 1.0ms | 109ms | 38,066 | 37,335 | 3,078 | 11,815 | 3.4MB |
| scaling/facet-width/1 | 13.8ms | 0.1ms | 10.3ms | 5,358 | 4,627 | 2,444 | 602 | 2.2MB |
| scaling/facet-width/16 | 62.7ms | 0.6ms | 59.2ms | 36,229 | 35,498 | 8,264 | 5,309 | 8.9MB |
| scaling/facet-width/2 | 29.2ms | 0.6ms | 25.7ms | 11,907 | 11,176 | 5,266 | 1,333 | 5.2MB |
| scaling/facet-width/4 | 37.0ms | 0.4ms | 33.5ms | 16,477 | 15,746 | 6,215 | 2,048 | 6.1MB |
| scaling/facet-width/8 | 45.0ms | 0.4ms | 41.5ms | 23,061 | 22,330 | 6,898 | 3,135 | 7.1MB |
| scaling/group-accumulators/16 | 32.8ms | 0.5ms | 29.3ms | 12,258 | 11,527 | 6,187 | 1,396 | 6.6MB |
| scaling/group-accumulators/2 | 21.0ms | 0.3ms | 17.5ms | 6,596 | 5,865 | 3,900 | 643 | 4.0MB |
| scaling/group-accumulators/32 | 35.8ms | 0.8ms | 32.3ms | 13,202 | 12,471 | 6,283 | 1,412 | 6.7MB |
| scaling/group-accumulators/4 | 28.5ms | 0.7ms | 25.0ms | 9,952 | 9,221 | 5,229 | 1,250 | 5.5MB |
| scaling/group-accumulators/8 | 31.8ms | 0.4ms | 28.3ms | 11,786 | 11,055 | 6,139 | 1,388 | 6.6MB |
| scaling/literal-union/16 | 23.4ms | 0.2ms | 19.9ms | 8,380 | 7,649 | 4,607 | 672 | 4.3MB |
| scaling/literal-union/256 | 32.0ms | 0.1ms | 28.5ms | 13,900 | 13,169 | 5,087 | 2,112 | 4.6MB |
| scaling/literal-union/4 | 23.2ms | 0.4ms | 19.7ms | 8,104 | 7,373 | 4,583 | 600 | 4.3MB |
| scaling/literal-union/64 | 25.9ms | 0.4ms | 22.4ms | 9,484 | 8,753 | 4,703 | 960 | 4.4MB |
| scaling/pipeline-length/16 | 48.3ms | 0.5ms | 44.8ms | 30,781 | 30,050 | 6,740 | 1,137 | 7.8MB |
| scaling/pipeline-length/32 | 97.3ms | 1.0ms | 93.8ms | 92,701 | 91,970 | 9,632 | 1,949 | 12.3MB |
| scaling/pipeline-length/4 | 25.7ms | 0.7ms | 22.2ms | 9,121 | 8,390 | 4,613 | 654 | 4.6MB |
| scaling/pipeline-length/8 | 32.5ms | 0.4ms | 29.0ms | 14,461 | 13,730 | 5,318 | 803 | 5.7MB |
| scaling/schema-depth/1 | 23.5ms | 0.7ms | 20.0ms | 7,802 | 7,071 | 4,384 | 609 | 4.2MB |
| scaling/schema-depth/2 | 23.8ms | 0.2ms | 20.3ms | 8,539 | 7,808 | 4,425 | 643 | 4.1MB |
| scaling/schema-depth/4 | 24.9ms | 0.5ms | 21.4ms | 9,916 | 9,185 | 4,506 | 709 | 4.2MB |
| scaling/schema-depth/6 | 26.5ms | 0.4ms | 23.0ms | 11,278 | 10,547 | 4,586 | 775 | 4.2MB |
| scaling/schema-depth/8 | 28.1ms | 0.3ms | 24.6ms | 12,640 | 11,909 | 4,666 | 841 | 4.4MB |
| scaling/schema-width/10 | 23.7ms | 0.2ms | 20.2ms | 8,790 | 8,059 | 4,543 | 619 | 4.3MB |
| scaling/schema-width/160 | 41.5ms | 1.0ms | 38.0ms | 29,866 | 29,135 | 5,593 | 1,069 | 5.2MB |
| scaling/schema-width/20 | 25.0ms | 0.2ms | 21.5ms | 10,196 | 9,465 | 4,613 | 649 | 4.4MB |
| scaling/schema-width/40 | 26.9ms | 0.1ms | 23.4ms | 13,006 | 12,275 | 4,753 | 709 | 4.4MB |
| scaling/schema-width/80 | 32.3ms | 0.1ms | 28.8ms | 18,626 | 17,895 | 5,033 | 829 | 4.7MB |
| schema/deep | 4.2ms | 0.2ms | 0.7ms | 990 | 259 | 719 | 148 | 0.5MB |
| schema/nested-arrays | 7.9ms | 0.1ms | 4.4ms | 2,870 | 2,139 | 924 | 776 | 0.8MB |
| schema/order | 8.7ms | 0.1ms | 5.2ms | 3,172 | 2,441 | 1,021 | 903 | 0.9MB |
| schema/wide | 11.8ms | 0.2ms | 8.3ms | 5,058 | 4,327 | 1,111 | 1,500 | 1.1MB |
| schema/wide-nested | 7.3ms | 0.1ms | 3.8ms | 3,188 | 2,457 | 1,128 | 396 | 0.8MB |
| window/densify-fill | 15.9ms | 0.1ms | 12.4ms | 5,326 | 4,595 | 2,907 | 366 | 2.3MB |
| window/set-window-fields | 45.3ms | 0.6ms | 41.8ms | 18,648 | 17,917 | 8,274 | 1,996 | 8.8MB |

