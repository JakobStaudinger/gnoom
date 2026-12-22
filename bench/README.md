# Type-checking benchmark

Measures how expensive gnoom's types are for the TypeScript checker. It does not
look at runtime or MongoDB, only at type-checking.

```sh
pnpm bench run before-refactor     # run the suite and store it as "before-refactor"
# ... change some types ...
pnpm bench run after-refactor
pnpm bench compare before-refactor after-refactor
```

| Command                              | What it does                                                                             |
| ------------------------------------ | ---------------------------------------------------------------------------------------- |
| `pnpm bench run <name>`              | Runs the suite and stores `bench/results/<name>.json` plus a markdown report `<name>.md` |
| `pnpm bench compare [base] [target]` | Compares two runs (default: the two most recent)                                         |
| `pnpm bench report [name]`           | Prints the report of a stored run again (`--verbose` for more)                           |
| `pnpm bench profile <case> [name]`   | Detailed profile of a single case                                                        |
| `pnpm bench list`                    | Lists stored runs                                                                        |
| `pnpm bench cases`                   | Lists all cases                                                                          |
| `pnpm bench:check`                   | Type-checks all case files with `tsc` (they must compile without errors)                 |

Useful options for `run`:

- `--filter <regex>`: only run matching cases, e.g. `--filter 'match/|lookup/'`. The baseline always runs.
- `--iterations <n>`: timed iterations per case (default 5).
- `--quick`: 2 iterations, no scaling cases. Good while iterating on a change.
- `--no-profile`: skip the tracing pass (no bottleneck analysis, faster).
- `--note "<text>"`: free text stored with the run.
- `--force`: overwrite an existing run with the same name.

A full run takes about 1–2 minutes. Requires Node ≥ 18.

## How it measures

The runner (`bench/run.mjs`) uses the TypeScript compiler API in-process,
with the compiler options from `bench/tsconfig.json` (same as the library's).
For every measurement it creates a **fresh `Program` and type checker for
exactly one case file**, so cases and iterations share no type information.
Parsed source files are cached, so parsing and binding are not part of the
measurement.

For each case it records:

| Metric           | Meaning                                                                                        | Deterministic? |
| ---------------- | ---------------------------------------------------------------------------------------------- | -------------- |
| `check`          | Time of `getSemanticDiagnostics(caseFile)` (median of N, `±` is the median absolute deviation) | no             |
| `instantiations` | Type instantiations the checker performed                                                      | **yes**        |
| `types`          | Types the checker created                                                                      | **yes**        |
| `relations`      | Entries added to the assignability/identity caches                                             | **yes**        |
| `mem`            | Heap retained after checking (after GC)                                                        | roughly        |

`net` values have the `baseline/empty` case subtracted. That case is the
smallest possible pipeline (`aggregate<Small>().toArray()`), so `net` is the
cost of the feature under test, not the fixed cost of loading gnoom.

**Prefer instantiation and type counts when comparing.** They don't depend on
the machine or its load, and they usually move together with check time. Check
time between two separate runs drifts by a few percent even with identical
code. `compare` estimates that drift from the cases whose instantiation counts
did not change.

Every case must type-check **without errors**. Cases that produce unexpected
diagnostics are excluded from the results and reported as failed. Cases that
test the error path use `// @ts-expect-error`, so the benchmark still fails if
the error disappears.

## Bottleneck analysis

After the timed iterations every case is checked once more with TypeScript's
tracing enabled (the same data `tsc --generateTrace` writes). From that the
report derives:

- **Where to focus**: a short list of generated findings (see below).
- **Hot library areas / types**: which of gnoom's declarations (type aliases
  and interfaces in `src/`) created the most types. This is usually the best
  place to optimize. When the counts are spread evenly over many
  declarations, that points to a fan-out (something instantiates all of them).
- **Scaling**: generated cases (`bench/lib/generate.mjs`) that repeat the same
  pipeline at growing sizes: schema width, nesting depth, nested arrays,
  pipeline length, `$addFields` width, `$group` accumulators, literal union
  size and `$facet` width. For each family it estimates the growth exponent
  of instantiations (≈1 linear, ≈2 quadratic). The size at which a family
  stops compiling (e.g. `TS2589: Type instantiation is excessively deep`) is
  reported as a limit.
- **Check time by pipeline method**: sampled self time, attributed to `.$match`,
  `.$addFields`, `.toArray`, ...
- **Hottest expressions**: the expressions in the case files with the highest
  self time, so you can see which stage call is slow.
- **Slowest assignability checks**: the most expensive
  `structuredTypeRelatedTo` calls, with source and target types.
- **Created types by kind**: unions, intersections, string literals, ...

TypeScript samples trace events (events over 10ms are always recorded, shorter
ones with a probability proportional to their duration). Time-based hot spots
are therefore indicative. The type counts are exact.

`pnpm bench profile <case>` shows all of this for a single case. The raw trace
of the latest run is kept in `bench/.traces/<case>/`. Open `trace.json` in
[Perfetto](https://ui.perfetto.dev) or run `npx analyze-trace bench/.traces/<case>`.

## Cases

Cases live in `bench/cases/<category>/<name>.ts` and share the schemas in
`bench/schemas.ts`. The case id is the path without `.ts` (e.g. `match/logical`)
and the first comment line is its description.

| Category      | Covers                                                                                                                          |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `baseline`    | The smallest pipeline, subtracted from all others                                                                               |
| `schema`      | Cost of `aggregate<T>()` + `toArray()` for different schema shapes                                                              |
| `match`       | Query predicates: operators, dotted paths, `$elemMatch`, logical operators, narrowing, `$expr`, wide schemas                    |
| `expressions` | Arithmetic, string, date, array, conditional, nested, variables, type conversion, many computed fields                          |
| `group`       | Accumulators, compound `_id`, expressions inside accumulators, re-grouping                                                      |
| `lookup`      | `localField`/`foreignField`, `let` + pipeline, nested lookups, `$graphLookup`, `$unionWith`                                     |
| `reshape`     | `$project`, `$unwind`, `$replaceRoot`/`$replaceWith`, the cheap stages                                                          |
| `facet`       | `$facet`, `$bucket`, `$bucketAuto`                                                                                              |
| `window`      | `$setWindowFields`, `$densify`, `$fill`                                                                                         |
| `pipelines`   | Realistic end-to-end pipelines, a 30+ stage chain, `.with()` branching, type refinement, a "service module" with many pipelines |
| `errors`      | The error path: invalid arguments, unknown fields, an error that only surfaces at `toArray`                                     |
| `scaling`     | Generated (see above), written to `bench/.generated/`                                                                           |

To add a case, drop a new `.ts` file into the matching folder, start it with a
one-line comment that describes it, and end pipelines with `.toArray()` so the
error checking in `toArray` is part of the measurement. Run `pnpm bench:check`
to make sure it compiles. New cases show up as "new" in comparisons with older
runs.

## Results

`bench/results/` holds one JSON file (all raw data, including per-iteration
samples and profiles) and one markdown report per run. Timings are specific to
the machine, so compare runs made on the same machine. The JSON also records the
commit, whether `src/` had uncommitted changes, and the TypeScript and Node
versions.
