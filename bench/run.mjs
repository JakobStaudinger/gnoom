#!/usr/bin/env node
// gnoom type-check benchmark. See bench/README.md for documentation.

import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { analyzeTrace } from './lib/analyze.mjs';
import { generateScalingCases } from './lib/generate.mjs';
import { createEnvironment, measureOnce } from './lib/measure.mjs';
import {
  buildSummary,
  fmtMs,
  renderCaseProfile,
  renderComparison,
  renderRunReport
} from './lib/report.mjs';
import { mad, median } from './lib/stats.mjs';

const BENCH_DIR = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(BENCH_DIR, '..');
const SRC_DIR = path.join(ROOT_DIR, 'src');
const CASES_DIR = path.join(BENCH_DIR, 'cases');
const GENERATED_DIR = path.join(BENCH_DIR, '.generated');
const TRACE_DIR = path.join(BENCH_DIR, '.traces');
const RESULTS_DIR = path.join(BENCH_DIR, 'results');
const TSCONFIG = path.join(BENCH_DIR, 'tsconfig.json');
const BASELINE_ID = 'baseline/empty';

class UsageError extends Error {}

const USAGE = `Usage: node bench/run.mjs <command> [options]

Commands:
  run <name>              Run the benchmark and store the results as <name>
      -i, --iterations N  Timed iterations per case (default 5)
      -f, --filter RE     Only run cases whose id matches the regular expression
                          (the baseline always runs)
          --quick         2 iterations, no scaling cases
          --no-scaling    Skip the generated scaling cases
          --no-profile    Skip the tracing pass (no bottleneck analysis)
          --note TEXT     Free text stored with the results
          --force         Overwrite an existing run with the same name
  compare [base] [target] Compare two runs (default: the two most recent)
          --all           List all cases, not only the changed ones
          --threshold P   Minimum relative time change to report (default 0.1)
          --md FILE       Also write the comparison as markdown
  report [name]           Print the report of a stored run (default: latest)
          --verbose       Include scaling cases and more rows
  profile <case> [name]   Detailed profile of a single case of a stored run
  list                    List stored runs
  cases                   List all benchmark cases`;

// Re-launch with --expose-gc so memory measurements are meaningful
if (typeof globalThis.gc !== 'function' && !process.env.GNOOM_BENCH_CHILD) {
  const child = spawnSync(
    process.execPath,
    ['--expose-gc', ...process.execArgv, ...process.argv.slice(1)],
    {
      stdio: 'inherit',
      env: { ...process.env, GNOOM_BENCH_CHILD: '1' }
    }
  );
  process.exit(child.status ?? 1);
}

const { values: options, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    iterations: { type: 'string', short: 'i' },
    filter: { type: 'string', short: 'f' },
    quick: { type: 'boolean' },
    'no-scaling': { type: 'boolean' },
    'no-profile': { type: 'boolean' },
    note: { type: 'string' },
    force: { type: 'boolean' },
    all: { type: 'boolean' },
    threshold: { type: 'string' },
    md: { type: 'string' },
    verbose: { type: 'boolean' },
    help: { type: 'boolean', short: 'h' }
  }
});

// ---------------------------------------------------------------------------
// run
// ---------------------------------------------------------------------------

async function run(name) {
  if (!name)
    throw new UsageError(
      'A run needs a name, e.g. `node bench/run.mjs run before-refactor`'
    );
  if (!/^[\w.@+-]+$/.test(name))
    throw new UsageError(
      'Run names may only contain letters, digits and . _ - + @'
    );

  const resultFile = path.join(RESULTS_DIR, `${name}.json`);
  if (fs.existsSync(resultFile) && !options.force) {
    throw new UsageError(
      `A run named "${name}" already exists (use --force to overwrite)`
    );
  }

  const iterations = Number(options.iterations ?? (options.quick ? 2 : 5));
  const withScaling = !options['no-scaling'] && !options.quick;
  const withProfile = !options['no-profile'];
  const filter = options.filter ? new RegExp(options.filter) : null;

  const cases = collectCases({ scaling: withScaling }).filter(
    (c) => c.id === BASELINE_ID || !filter || filter.test(c.id)
  );
  const env = createEnvironment(TSCONFIG);

  log(
    `Running ${cases.length} cases, ${iterations} iterations each (TypeScript ${env.typescriptVersion})`
  );

  // 1. Validation + warm-up: every case must type-check without diagnostics.
  const state = new Map();
  for (const [i, c] of cases.entries()) {
    progress(`warm-up ${i + 1}/${cases.length} ${c.id}`);
    const result = measureOnce(env, c.file);
    state.set(c.id, {
      ...c,
      samples: [],
      counters: pickCounters(result),
      diagnostics: result.diagnostics,
      failed: result.diagnostics.length > 0
    });
  }
  progressDone();

  const failed = [...state.values()].filter((c) => c.failed);
  for (const c of failed) {
    if (c.scaling) {
      console.error(
        `! ${c.id} does not type-check (reported as a scaling limit): ${c.diagnostics[0]?.split('\n')[0]}`
      );
      continue;
    }
    console.error(`✖ ${c.id} has unexpected diagnostics and is excluded:`);
    for (const d of c.diagnostics.slice(0, 5)) console.error(`    ${d}`);
  }
  if (state.get(BASELINE_ID)?.failed)
    throw new Error('The baseline case failed to type-check');

  // 2. Timed iterations. Cases are interleaved (and shuffled per iteration) so
  //    that drift (thermal throttling, background load, ...) affects all cases equally.
  const active = [...state.values()].filter((c) => !c.failed);
  for (let iteration = 0; iteration < iterations; iteration++) {
    const order = shuffle([...active], iteration + 1);
    for (const [i, c] of order.entries()) {
      progress(
        `iteration ${iteration + 1}/${iterations} ${i + 1}/${order.length} ${c.id}`
      );
      const result = measureOnce(env, c.file);
      c.samples.push({ checkMs: result.checkMs, memoryMB: result.memoryMB });
      const counters = pickCounters(result);
      if (counters.instantiations !== c.counters.instantiations)
        c.nondeterministic = true;
    }
  }
  progressDone();

  // 3. Profiling pass with tracing enabled (tracing slows the checker down, so
  //    it is kept separate from the timed iterations).
  if (withProfile) {
    for (const [i, c] of active.entries()) {
      progress(`profiling ${i + 1}/${active.length} ${c.id}`);
      const traceDir = path.join(TRACE_DIR, c.id);
      const result = measureOnce(env, c.file, { traceDir });
      c.profile = analyzeTrace({
        traceDir,
        caseFile: result.sourceFile.fileName,
        srcDir: SRC_DIR,
        getSourceFile: (file) => result.program.getSourceFile(file)
      });
    }
    progressDone();
  }

  // 4. Assemble results
  const baseline = state.get(BASELINE_ID);
  const baselineMs = median(baseline.samples.map((s) => s.checkMs));
  const results = {
    schemaVersion: 1,
    name,
    note: options.note,
    createdAt: new Date().toISOString(),
    git: gitInfo(),
    env: {
      node: process.version,
      typescript: env.typescriptVersion,
      platform: `${os.platform()} ${os.arch()}`,
      cpu: os.cpus()[0]?.model ?? 'unknown',
      iterations,
      filter: options.filter ?? null,
      scaling: withScaling,
      profile: withProfile
    },
    cases: {}
  };

  for (const c of state.values()) {
    const times = c.samples.map((s) => s.checkMs);
    results.cases[c.id] = {
      id: c.id,
      category: c.category,
      file: path.relative(ROOT_DIR, c.file),
      description: c.description,
      scaling: c.scaling,
      failed: c.failed,
      diagnostics: c.diagnostics,
      nondeterministic: c.nondeterministic || undefined,
      checkMs: {
        median: median(times),
        min: Math.min(...times),
        max: Math.max(...times),
        mad: mad(times),
        samples: times.map((t) => Math.round(t * 1000) / 1000)
      },
      memoryMB: median(c.samples.map((s) => s.memoryMB)),
      ...c.counters,
      net: {
        checkMs: median(times) - baselineMs,
        instantiations:
          c.counters.instantiations - baseline.counters.instantiations,
        types: c.counters.types - baseline.counters.types
      },
      profile: c.profile
    };
  }

  results.summary = buildSummary(results);

  fs.mkdirSync(RESULTS_DIR, { recursive: true });
  fs.writeFileSync(resultFile, JSON.stringify(results, null, 2));
  const reportFile = path.join(RESULTS_DIR, `${name}.md`);
  fs.writeFileSync(
    reportFile,
    renderRunReport(results, 'md', { verbose: true })
  );

  console.log(renderRunReport(results, 'text'));
  log(`Results: ${path.relative(process.cwd(), resultFile)}`);
  log(`Report:  ${path.relative(process.cwd(), reportFile)}`);

  const previous = latestRuns(2).find((n) => n !== name);
  if (previous) log(`Compare: node bench/run.mjs compare ${previous} ${name}`);

  // Failing scaling cases are reported as limits, not as errors
  if (failed.some((c) => !c.scaling)) process.exitCode = 1;
}

function pickCounters(result) {
  return {
    types: result.types,
    instantiations: result.instantiations,
    symbols: result.symbols,
    relations: result.relations
  };
}

// ---------------------------------------------------------------------------
// other commands
// ---------------------------------------------------------------------------

function compare(baseName, targetName) {
  if (!baseName || !targetName) {
    const runs = latestRuns(2);
    if (runs.length < 2 && !baseName)
      throw new UsageError('Need at least two stored runs to compare');
    if (!baseName) [targetName, baseName] = runs;
    else targetName = runs.find((r) => r !== baseName);
  }

  const base = loadRun(baseName);
  const target = loadRun(targetName);
  const threshold = options.threshold ? Number(options.threshold) : undefined;

  console.log(
    renderComparison(base, target, 'text', { threshold, all: options.all })
  );
  if (options.md) {
    fs.writeFileSync(
      options.md,
      renderComparison(base, target, 'md', { threshold, all: options.all })
    );
    log(`Markdown written to ${options.md}`);
  }
}

function profile(caseId, runName) {
  if (!caseId)
    throw new UsageError('Which case? See `node bench/run.mjs cases`');
  const results = loadRun(runName ?? latestRuns(1)[0]);
  const c = results.cases[caseId];
  if (!c) throw new UsageError(`Run "${results.name}" has no case "${caseId}"`);
  console.log(renderCaseProfile(c));
  const traceDir = path.join(TRACE_DIR, caseId);
  if (fs.existsSync(traceDir)) {
    log(
      `Raw trace of the latest run: ${path.relative(process.cwd(), traceDir)}`
    );
    log(
      '  open trace.json in https://ui.perfetto.dev or about://tracing, or run'
    );
    log(`  npx analyze-trace ${path.relative(process.cwd(), traceDir)}`);
  }
}

function list() {
  const runs = latestRuns(Infinity);
  if (!runs.length) {
    console.log(
      'No stored runs. Start one with `node bench/run.mjs run <name>`.'
    );
    return;
  }
  for (const name of runs.reverse()) {
    const r = loadRun(name);
    const s = r.summary.totals;
    console.log(
      `${name.padEnd(30)} ${r.createdAt.slice(0, 19).replace('T', ' ')}  ${(r.git.commit ?? '').slice(0, 8)}${r.git.dirty ? '*' : ' '}  ` +
        `${String(s.cases).padStart(3)} cases  ${fmtMs(s.checkMs).padStart(8)}  ${s.instantiations.toLocaleString('en-US').padStart(12)} inst.` +
        (r.note ? `  ${r.note}` : '')
    );
  }
}

// ---------------------------------------------------------------------------
// helpers
// ---------------------------------------------------------------------------

function collectCases({ scaling }) {
  const cases = [];
  const walk = (dir) => {
    for (const entry of fs
      .readdirSync(dir, { withFileTypes: true })
      .sort((a, b) => a.name.localeCompare(b.name))) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.name.endsWith('.ts')) {
        const id = path
          .relative(CASES_DIR, full)
          .replace(/\\/g, '/')
          .replace(/\.ts$/, '');
        cases.push({
          id,
          category: id.split('/')[0],
          file: full,
          description: describeCase(full)
        });
      }
    }
  };
  walk(CASES_DIR);

  if (scaling) cases.push(...generateScalingCases(GENERATED_DIR));
  return cases;
}

function describeCase(file) {
  const firstComment = fs.readFileSync(file, 'utf8').match(/^\/\/ ?(.*)$/m);
  return firstComment?.[1] ?? '';
}

function loadRun(name) {
  if (!name) throw new UsageError('No stored runs found');
  const file = path.join(RESULTS_DIR, `${name}.json`);
  if (!fs.existsSync(file))
    throw new UsageError(
      `No run named "${name}" (see \`node bench/run.mjs list\`)`
    );
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

/** Names of stored runs, most recent first */
function latestRuns(count) {
  if (!fs.existsSync(RESULTS_DIR)) return [];
  return fs
    .readdirSync(RESULTS_DIR)
    .filter((f) => f.endsWith('.json'))
    .map((f) => {
      try {
        const { createdAt } = JSON.parse(
          fs.readFileSync(path.join(RESULTS_DIR, f), 'utf8')
        );
        return { name: f.slice(0, -5), createdAt: createdAt ?? '' };
      } catch {
        return null;
      }
    })
    .filter(Boolean)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, count)
    .map((r) => r.name);
}

function gitInfo() {
  const git = (...gitArgs) => {
    try {
      return execFileSync('git', gitArgs, {
        cwd: ROOT_DIR,
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'ignore']
      }).trim();
    } catch {
      return null;
    }
  };
  const status = git('status', '--porcelain', '--', 'src');
  return {
    commit: git('rev-parse', 'HEAD'),
    branch: git('rev-parse', '--abbrev-ref', 'HEAD'),
    // only changes to the library itself count as "dirty"
    dirty: status === null ? null : status.length > 0
  };
}

/** Deterministic Fisher-Yates shuffle */
function shuffle(items, seed) {
  let s = seed * 2654435761;
  const random = () => {
    s = (s * 1103515245 + 12345) % 2147483648;
    return s / 2147483648;
  };
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}

function log(message) {
  console.log(message);
}

const interactive = process.stderr.isTTY;
function progress(message) {
  if (interactive) process.stderr.write(`\r\x1b[K${message}`);
}
function progressDone() {
  if (interactive) process.stderr.write('\r\x1b[K');
}

// ---------------------------------------------------------------------------

async function main() {
  const [command, ...args] = positionals;

  try {
    if (options.help || !command) {
      console.log(USAGE);
    } else if (command === 'run') {
      await run(args[0]);
    } else if (command === 'compare') {
      compare(args[0], args[1]);
    } else if (command === 'report') {
      const results = loadRun(args[0] ?? latestRuns(1)[0]);
      console.log(
        renderRunReport(results, 'text', { verbose: options.verbose })
      );
    } else if (command === 'profile') {
      profile(args[0], args[1]);
    } else if (command === 'list') {
      list();
    } else if (command === 'cases') {
      for (const c of collectCases({ scaling: true }))
        console.log(`${c.id.padEnd(40)} ${c.description}`);
    } else {
      throw new UsageError(`Unknown command "${command}"`);
    }
  } catch (error) {
    if (error instanceof UsageError) {
      console.error(`Error: ${error.message}\n\n${USAGE}`);
      process.exit(2);
    }
    throw error;
  }
}

await main();
