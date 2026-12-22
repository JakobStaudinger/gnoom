// Builds the bottleneck summary for a run and renders run reports / comparisons
// as plain text (terminal) or markdown.

import {
  describeExponent,
  geometricMean,
  growthExponent,
  median
} from './stats.mjs';

const BASELINE_ID = 'baseline/empty';

// ---------------------------------------------------------------------------
// Summary / bottleneck analysis
// ---------------------------------------------------------------------------

export function buildSummary(results) {
  const all = Object.values(results.cases).filter((c) => !c.failed);
  const baseline = results.cases[BASELINE_ID];
  const regular = all.filter(
    (c) => c.category !== 'scaling' && c.id !== BASELINE_ID
  );

  // Per category totals
  const categories = new Map();
  for (const c of regular) {
    const entry = categories.get(c.category) ?? {
      category: c.category,
      cases: 0,
      netCheckMs: 0,
      netInstantiations: 0
    };
    entry.cases++;
    entry.netCheckMs += c.net.checkMs;
    entry.netInstantiations += c.net.instantiations;
    categories.set(c.category, entry);
  }
  const categoryList = [...categories.values()]
    .map((c) => ({
      ...c,
      avgCheckMs: c.netCheckMs / c.cases,
      avgInstantiations: c.netInstantiations / c.cases
    }))
    .sort((a, b) => b.avgInstantiations - a.avgInstantiations);

  // Library types aggregated over all regular cases
  const libraryTypes = new Map();
  let libraryTotal = 0;
  const typeKinds = {};
  for (const c of regular) {
    if (!c.profile) continue;
    libraryTotal += c.profile.libraryTypes;
    for (const t of c.profile.hotTypes) {
      const entry = libraryTypes.get(t.label) ?? { ...t, count: 0, cases: [] };
      entry.count += t.count;
      entry.cases.push({ id: c.id, count: t.count });
      libraryTypes.set(t.label, entry);
    }
    for (const [kind, n] of Object.entries(c.profile.typeKinds)) {
      typeKinds[kind] = (typeKinds[kind] ?? 0) + n;
    }
  }
  const hotTypes = [...libraryTypes.values()]
    .sort((a, b) => b.count - a.count)
    .slice(0, 25)
    .map((t) => ({
      label: t.label,
      name: t.name,
      file: t.file,
      line: t.line,
      count: t.count,
      share: libraryTotal ? t.count / libraryTotal : 0,
      topCases: t.cases.sort((a, b) => b.count - a.count).slice(0, 3)
    }));

  const hotAreas = aggregateAreas([...libraryTypes.values()], libraryTotal);

  const hotSpots = regular
    .flatMap((c) =>
      (c.profile?.hotSpots ?? []).map((h) => ({ case: c.id, ...h }))
    )
    .sort((a, b) => b.selfMs - a.selfMs)
    .slice(0, 15);

  const slowRelations = regular
    .flatMap((c) =>
      (c.profile?.slowRelations ?? []).map((r) => ({ case: c.id, ...r }))
    )
    .sort((a, b) => b.ms - a.ms)
    .slice(0, 10);

  // Scaling families
  const families = new Map();
  for (const c of all.filter((c) => c.scaling)) {
    const entry = families.get(c.scaling.family) ?? {
      family: c.scaling.family,
      parameter: c.scaling.parameter,
      points: []
    };
    entry.points.push({
      size: c.scaling.size,
      id: c.id,
      instantiations: c.instantiations,
      types: c.types,
      checkMs: c.checkMs.median,
      hotTypes: c.profile?.hotTypes.slice(0, 3) ?? []
    });
    families.set(c.scaling.family, entry);
  }
  // Scaling cases that failed to type-check mark a hard limit (e.g. TS2589)
  for (const c of Object.values(results.cases).filter(
    (c) => c.failed && c.scaling
  )) {
    const entry = families.get(c.scaling.family) ?? {
      family: c.scaling.family,
      parameter: c.scaling.parameter,
      points: []
    };
    const code = c.diagnostics[0]?.match(/TS(\d+)/)?.[0] ?? 'error';
    if (!entry.limit || c.scaling.size < entry.limit.size) {
      entry.limit = {
        size: c.scaling.size,
        code,
        message: c.diagnostics[0]?.replace(/^.*? - TS\d+: /, '') ?? ''
      };
    }
    families.set(c.scaling.family, entry);
  }

  const scaling = [...families.values()].map((f) => {
    f.points.sort((a, b) => a.size - b.size);
    const k = growthExponent(
      f.points.map((p) => ({ size: p.size, cost: p.instantiations }))
    );
    const kTime = growthExponent(
      f.points.map((p) => ({ size: p.size, cost: p.checkMs }))
    );
    const first = f.points[0];
    const last = f.points[f.points.length - 1];
    return {
      ...f,
      exponent: k,
      exponentTime: kTime,
      verdict: describeExponent(k),
      growth: first.instantiations
        ? last.instantiations / first.instantiations
        : null,
      sizeGrowth: last.size / first.size
    };
  });

  // Sampled check time per pipeline method (.$match, .$group, .toArray, ...)
  const stages = new Map();
  let stageTotal = 0;
  for (const c of regular) {
    for (const [stage, ms] of Object.entries(c.profile?.stageTimes ?? {})) {
      const entry = stages.get(stage) ?? { stage, ms: 0, cases: 0 };
      entry.ms += ms;
      entry.cases++;
      stageTotal += ms;
      stages.set(stage, entry);
    }
  }
  const stageTimes = [...stages.values()]
    .sort((a, b) => b.ms - a.ms)
    .map((st) => ({ ...st, share: stageTotal ? st.ms / stageTotal : 0 }));

  const ranking = {
    byInstantiations: [...regular]
      .sort((a, b) => b.net.instantiations - a.net.instantiations)
      .slice(0, 10)
      .map(rankEntry),
    byCheckMs: [...regular]
      .sort((a, b) => b.net.checkMs - a.net.checkMs)
      .slice(0, 10)
      .map(rankEntry)
  };

  const totals = {
    cases: regular.length,
    checkMs: regular.reduce((s, c) => s + c.checkMs.median, 0),
    netCheckMs: regular.reduce((s, c) => s + c.net.checkMs, 0),
    instantiations: regular.reduce((s, c) => s + c.instantiations, 0),
    types: regular.reduce((s, c) => s + c.types, 0),
    libraryTypes: libraryTotal
  };

  const summary = {
    baseline:
      baseline && !baseline.failed
        ? {
            checkMs: baseline.checkMs.median,
            instantiations: baseline.instantiations,
            types: baseline.types
          }
        : null,
    totals,
    categories: categoryList,
    ranking,
    hotTypes,
    hotAreas,
    typeKinds,
    hotSpots,
    stageTimes,
    slowRelations,
    scaling
  };

  summary.recommendations = buildRecommendations(summary, regular);
  return summary;
}

/**
 * Groups library types by area: the directory of the declaring file, except
 * for the generic helpers in src/types/ which are reported per file.
 */
export function areaOf(file) {
  const dir = file.includes('/') ? file.slice(0, file.lastIndexOf('/')) : '.';
  return dir === 'types' || dir === '.' ? file : `${dir}/*`;
}

function aggregateAreas(types, total) {
  const areas = new Map();
  for (const t of types) {
    const area = areaOf(t.file);
    const entry = areas.get(area) ?? { area, count: 0, declarations: [] };
    entry.count += t.count;
    entry.declarations.push({ name: t.name, count: t.count });
    areas.set(area, entry);
  }
  return [...areas.values()]
    .sort((a, b) => b.count - a.count)
    .slice(0, 15)
    .map((a) => ({
      area: a.area,
      count: a.count,
      share: total ? a.count / total : 0,
      topDeclarations: a.declarations
        .sort((x, y) => y.count - x.count)
        .slice(0, 4)
    }));
}

function rankEntry(c) {
  return {
    id: c.id,
    netCheckMs: c.net.checkMs,
    netInstantiations: c.net.instantiations,
    types: c.types
  };
}

function buildRecommendations(summary, cases) {
  const out = [];

  // 1. Areas and type declarations that dominate type creation
  for (const a of summary.hotAreas.slice(0, 2)) {
    if (a.share < 0.1) continue;
    out.push(
      `\`src/${a.area}\` produces ${pct(a.share)} of all types gnoom created across the suite ` +
        `(${fmtInt(a.count)}), mostly from ${a.topDeclarations.map((d) => `\`${d.name}\``).join(', ')}.`
    );
  }
  const topArea = summary.hotAreas[0];
  if (topArea && topArea.topDeclarations.length >= 4) {
    const counts = topArea.topDeclarations.map((d) => d.count);
    if (Math.max(...counts) / Math.min(...counts) < 1.5) {
      out.push(
        `The types in \`src/${topArea.area}\` are spread almost evenly over many declarations ` +
          `(${topArea.topDeclarations.map((d) => `${d.name} ${fmtInt(d.count)}`).join(', ')}, …). ` +
          `That is a fan-out: something instantiates *all* of them for every new type argument, not just the one that is used` +
          (topArea.area === 'stages/*'
            ? ` (every pipeline step creates a new \`Aggregate<State>\`, which maps over all stages in \`AllStages\`, src/stages/index.ts).`
            : '.')
      );
    }
  }

  for (const t of summary.hotTypes.slice(0, 3)) {
    out.push(
      `\`${t.name}\` (src/${t.file}:${t.line}) created ${fmtInt(t.count)} types, ` +
        `${pct(t.share)} of all types gnoom created across the suite. ` +
        `Biggest contributors: ${t.topCases.map((c) => `${c.id} (${fmtInt(c.count)})`).join(', ')}.`
    );
  }

  // 2. Scaling problems
  const badScaling = summary.scaling
    .filter((s) => s.exponent !== null && s.exponent >= 1.3)
    .sort((a, b) => b.exponent - a.exponent);
  for (const s of badScaling) {
    const last = s.points[s.points.length - 1];
    const culprits = last.hotTypes.map((t) => `\`${t.name}\``).join(', ');
    out.push(
      `Scaling: \`${s.family}\` grows ${s.verdict} (~O(n^${s.exponent.toFixed(1)})) in instantiations ` +
        `(${s.parameter} ×${fmtNum(s.sizeGrowth)} → instantiations ×${fmtNum(s.growth)}).` +
        (culprits
          ? ` Most types in the largest variant come from ${culprits}.`
          : '')
    );
  }

  for (const s of summary.scaling.filter((s) => s.limit)) {
    const lastOk = s.points[s.points.length - 1];
    out.push(
      `Limit: \`${s.family}\` fails to type-check at ${s.parameter} = ${s.limit.size} (${s.limit.code}: ${s.limit.message.split('\n')[0]})` +
        (lastOk ? `; ${s.parameter} = ${lastOk.size} still works.` : '.')
    );
  }

  // Pipeline methods that dominate check time
  const topStage = summary.stageTimes[0];
  if (topStage && topStage.share > 0.3) {
    out.push(
      `\`${topStage.stage}\` accounts for ${pct(topStage.share)} of the sampled check time across all cases ` +
        `(${fmtMs(topStage.ms)} in ${topStage.cases} cases).`
    );
  }

  // 3. Heaviest category
  const [heaviest, second] = summary.categories;
  if (
    heaviest &&
    second &&
    heaviest.avgInstantiations > 1.5 * second.avgInstantiations
  ) {
    out.push(
      `Category \`${heaviest.category}\` is the most expensive per case ` +
        `(${fmtInt(heaviest.avgInstantiations)} net instantiations on average, ` +
        `${fmtNum(heaviest.avgInstantiations / Math.max(1, second.avgInstantiations))}× the next one, \`${second.category}\`).`
    );
  }

  // 4. Individual heavy cases
  const totalNet = cases.reduce(
    (s, c) => s + Math.max(0, c.net.instantiations),
    0
  );
  for (const c of summary.ranking.byInstantiations.slice(0, 3)) {
    const share = totalNet ? c.netInstantiations / totalNet : 0;
    if (share > 0.08) {
      out.push(
        `Case \`${c.id}\` alone accounts for ${pct(share)} of all net instantiations in the suite ` +
          `(${fmtInt(c.netInstantiations)}, ${fmtMs(c.netCheckMs)}).`
      );
    }
  }

  // 5. The hottest expression
  const spot = summary.hotSpots[0];
  if (spot) {
    out.push(
      `Slowest single expression: \`${spot.text}\` in ${spot.case}:${spot.line} ` +
        `(${fmtMs(spot.selfMs)} self time). Run \`bench profile ${spot.case}\` for details.`
    );
  }

  // 6. Type kinds
  const kinds = summary.typeKinds;
  const totalKinds = Object.values(kinds).reduce((a, b) => a + b, 0);
  const literalShare =
    ((kinds['string literal'] ?? 0) + (kinds['template literal'] ?? 0)) /
    Math.max(1, totalKinds);
  if (literalShare > 0.25) {
    out.push(
      `${pct(literalShare)} of all created types are string/template literal types. ` +
        `This usually points at path generation (field paths / dotted keys) being recomputed per state.`
    );
  }
  const intersections = (kinds.intersection ?? 0) / Math.max(1, totalKinds);
  if (intersections > 0.15) {
    out.push(
      `${pct(intersections)} of all created types are intersections. Deeply intersected state types ` +
        `(e.g. \`Merge\`/\`Simplify\`/\`&\`) are re-normalized on every stage and can be flattened.`
    );
  }

  return out;
}

// ---------------------------------------------------------------------------
// Rendering helpers
// ---------------------------------------------------------------------------

export function fmtInt(n) {
  return Number.isFinite(n) ? Math.round(n).toLocaleString('en-US') : 'n/a';
}

export function fmtNum(n, digits = 1) {
  return Number.isFinite(n) ? n.toFixed(digits) : 'n/a';
}

export function fmtMs(n) {
  if (!Number.isFinite(n)) return 'n/a';
  return n >= 100 ? `${n.toFixed(0)}ms` : `${n.toFixed(1)}ms`;
}

export function pct(n, digits = 1) {
  return Number.isFinite(n) ? `${(n * 100).toFixed(digits)}%` : 'n/a';
}

function signedPct(ratio) {
  if (!Number.isFinite(ratio)) return 'n/a';
  const value = (ratio - 1) * 100;
  return `${value >= 0 ? '+' : ''}${value.toFixed(1)}%`;
}

class Writer {
  constructor(format) {
    this.format = format;
    this.lines = [];
  }

  heading(text, level = 2) {
    if (this.format === 'md') {
      this.lines.push('', `${'#'.repeat(level)} ${text}`, '');
    } else {
      const underline = level <= 1 ? '=' : '-';
      this.lines.push('', text, underline.repeat(text.length));
    }
  }

  text(line = '') {
    this.lines.push(this.format === 'md' ? line : line.replace(/`/g, ''));
  }

  list(items, ordered = false) {
    items.forEach((item, i) =>
      this.text(`${ordered ? `${i + 1}.` : '-'} ${item}`)
    );
  }

  table(columns, rows) {
    if (!rows.length) {
      this.text('(none)');
      return;
    }
    const cells = rows.map((row) => columns.map((c) => String(c.value(row))));
    if (this.format === 'md') {
      this.lines.push(`| ${columns.map((c) => c.title).join(' | ')} |`);
      this.lines.push(
        `| ${columns.map((c) => (c.align === 'right' ? '---:' : '---')).join(' | ')} |`
      );
      for (const row of cells)
        this.lines.push(
          `| ${row.map((v) => v.replace(/\|/g, '\\|')).join(' | ')} |`
        );
      this.lines.push('');
      return;
    }
    const widths = columns.map((c, i) =>
      Math.max(c.title.length, ...cells.map((r) => r[i].length))
    );
    const pad = (v, i) =>
      columns[i].align === 'right'
        ? v.padStart(widths[i])
        : v.padEnd(widths[i]);
    this.lines.push(columns.map((c, i) => pad(c.title, i)).join('  '));
    this.lines.push(widths.map((w) => '-'.repeat(w)).join('  '));
    for (const row of cells) this.lines.push(row.map(pad).join('  '));
  }

  toString() {
    return this.lines.join('\n') + '\n';
  }
}

// ---------------------------------------------------------------------------
// Run report
// ---------------------------------------------------------------------------

export function renderRunReport(
  results,
  format = 'text',
  { verbose = false } = {}
) {
  const w = new Writer(format);
  const s = results.summary;

  w.heading(`gnoom type-check benchmark: ${results.name}`, 1);
  w.text(
    `${results.createdAt} · commit ${results.git.commit?.slice(0, 10) ?? 'unknown'}${results.git.dirty ? ' (dirty)' : ''}` +
      ` · TypeScript ${results.env.typescript} · Node ${results.env.node} · ${results.env.iterations} iterations`
  );
  if (results.note) w.text(`Note: ${results.note}`);
  w.text();
  if (s.baseline) {
    w.text(
      `Baseline (${BASELINE_ID}): ${fmtMs(s.baseline.checkMs)}, ${fmtInt(s.baseline.instantiations)} instantiations, ` +
        `${fmtInt(s.baseline.types)} types. "net" values below have the baseline subtracted.`
    );
  }
  w.text(
    `Suite total (${s.totals.cases} cases): ${fmtMs(s.totals.checkMs)} check time, ` +
      `${fmtInt(s.totals.instantiations)} instantiations, ${fmtInt(s.totals.types)} types.`
  );

  const failed = Object.values(results.cases).filter(
    (c) => c.failed && !c.scaling
  );
  if (failed.length) {
    w.heading('Failed cases (unexpected diagnostics, excluded from results)');
    for (const c of failed) {
      w.text(`- ${c.id}`);
      for (const d of c.diagnostics.slice(0, 5))
        w.text(`    ${d.split('\n')[0]}`);
    }
  }

  w.heading('Where to focus');
  if (s.recommendations.length) w.list(s.recommendations, true);
  else w.text('Nothing stands out.');

  w.heading('Hot library areas (types created, all cases)');
  w.table(
    [
      { title: 'area', value: (r) => `src/${r.area}` },
      { title: 'types', value: (r) => fmtInt(r.count), align: 'right' },
      { title: 'share', value: (r) => pct(r.share), align: 'right' },
      {
        title: 'main declarations',
        value: (r) =>
          r.topDeclarations
            .map((d) => `${d.name} (${compact(d.count)})`)
            .join(', ')
      }
    ],
    (s.hotAreas ?? []).slice(0, verbose ? 15 : 8)
  );

  w.heading('Hot library types (types created, all cases)');
  w.text(
    "Which of gnoom's type declarations produce the most types. Usually the best place to optimize."
  );
  w.text();
  w.table(
    [
      { title: '#', value: (r) => r.rank, align: 'right' },
      { title: 'declaration', value: (r) => r.name },
      { title: 'location', value: (r) => `src/${r.file}:${r.line}` },
      { title: 'types', value: (r) => fmtInt(r.count), align: 'right' },
      { title: 'share', value: (r) => pct(r.share), align: 'right' },
      {
        title: 'top cases',
        value: (r) => r.topCases.map((c) => c.id).join(', ')
      }
    ],
    s.hotTypes
      .slice(0, verbose ? 25 : 15)
      .map((t, i) => ({ ...t, rank: i + 1 }))
  );

  w.heading('Scaling');
  w.text(
    'Generated cases at increasing size. Exponent ≈ 1 is linear, ≈ 2 quadratic (based on instantiations).'
  );
  w.text();
  w.table(
    [
      { title: 'family', value: (r) => r.family },
      {
        title: 'parameter',
        value: (r) => `${r.parameter} ${r.points.map((p) => p.size).join('/')}`
      },
      {
        title: 'instantiations',
        value: (r) => r.points.map((p) => compact(p.instantiations)).join(' → ')
      },
      {
        title: 'check time',
        value: (r) => r.points.map((p) => fmtMs(p.checkMs)).join(' → ')
      },
      {
        title: 'exponent',
        value: (r) => fmtNum(r.exponent, 2),
        align: 'right'
      },
      { title: 'verdict', value: (r) => r.verdict },
      {
        title: 'limit',
        value: (r) =>
          r.limit ? `fails at ${r.limit.size} (${r.limit.code})` : ''
      }
    ],
    s.scaling
  );

  if (s.stageTimes?.length) {
    w.heading('Check time by pipeline method (sampled, all cases)');
    w.text(
      'Self time of expressions, attributed to the pipeline method call they belong to.'
    );
    w.text();
    w.table(
      [
        { title: 'method', value: (r) => r.stage },
        { title: 'self time', value: (r) => fmtMs(r.ms), align: 'right' },
        { title: 'share', value: (r) => pct(r.share), align: 'right' },
        { title: 'cases', value: (r) => r.cases, align: 'right' }
      ],
      s.stageTimes.slice(0, verbose ? 20 : 10)
    );
  }

  w.heading('Categories (net cost, excluding scaling cases)');
  w.table(
    [
      { title: 'category', value: (r) => r.category },
      { title: 'cases', value: (r) => r.cases, align: 'right' },
      {
        title: 'avg net time',
        value: (r) => fmtMs(r.avgCheckMs),
        align: 'right'
      },
      {
        title: 'avg net inst.',
        value: (r) => fmtInt(r.avgInstantiations),
        align: 'right'
      },
      {
        title: 'total net time',
        value: (r) => fmtMs(r.netCheckMs),
        align: 'right'
      },
      {
        title: 'total net inst.',
        value: (r) => fmtInt(r.netInstantiations),
        align: 'right'
      }
    ],
    s.categories
  );

  w.heading('Hottest expressions (self time, sampled)');
  w.table(
    [
      { title: 'case', value: (r) => `${r.case}:${r.line}` },
      { title: 'expression', value: (r) => r.text },
      { title: 'self', value: (r) => fmtMs(r.selfMs), align: 'right' }
    ],
    s.hotSpots.slice(0, verbose ? 15 : 10)
  );

  if (s.slowRelations.length) {
    w.heading('Slowest assignability checks');
    w.table(
      [
        { title: 'case', value: (r) => r.case },
        { title: 'source', value: (r) => r.source },
        { title: 'target', value: (r) => r.target },
        { title: 'time', value: (r) => fmtMs(r.ms), align: 'right' }
      ],
      s.slowRelations.slice(0, verbose ? 10 : 5)
    );
  }

  const kinds = Object.entries(s.typeKinds).sort((a, b) => b[1] - a[1]);
  const totalKinds = kinds.reduce((a, [, n]) => a + n, 0);
  w.heading('Created types by kind (all cases)');
  w.text(
    kinds
      .slice(0, 10)
      .map(([k, n]) => `${k} ${pct(n / totalKinds, 0)}`)
      .join(' · ')
  );

  w.heading('All cases');
  const caseRows = Object.values(results.cases)
    .filter((c) => !c.failed && (verbose || c.category !== 'scaling'))
    .sort((a, b) => a.id.localeCompare(b.id));
  w.table(
    [
      { title: 'case', value: (r) => r.id },
      { title: 'check', value: (r) => fmtMs(r.checkMs.median), align: 'right' },
      { title: '±', value: (r) => fmtMs(r.checkMs.mad), align: 'right' },
      {
        title: 'net check',
        value: (r) => fmtMs(r.net.checkMs),
        align: 'right'
      },
      {
        title: 'instantiations',
        value: (r) => fmtInt(r.instantiations),
        align: 'right'
      },
      {
        title: 'net inst.',
        value: (r) => fmtInt(r.net.instantiations),
        align: 'right'
      },
      { title: 'types', value: (r) => fmtInt(r.types), align: 'right' },
      { title: 'relations', value: (r) => fmtInt(r.relations), align: 'right' },
      { title: 'mem', value: (r) => `${fmtNum(r.memoryMB)}MB`, align: 'right' }
    ],
    caseRows
  );
  if (!verbose)
    w.text('(scaling cases omitted, use --verbose to include them)');

  return w.toString();
}

function compact(n) {
  if (!Number.isFinite(n)) return 'n/a';
  if (Math.abs(n) >= 1e6) return `${(n / 1e6).toFixed(1)}M`;
  if (Math.abs(n) >= 1e3) return `${(n / 1e3).toFixed(1)}k`;
  return String(Math.round(n));
}

// ---------------------------------------------------------------------------
// Profile of a single case
// ---------------------------------------------------------------------------

export function renderCaseProfile(c, format = 'text') {
  const w = new Writer(format);
  w.heading(`Profile: ${c.id}`, 1);
  w.text(c.description ?? '');
  w.text();
  w.text(
    `check ${fmtMs(c.checkMs.median)} (±${fmtMs(c.checkMs.mad)}, net ${fmtMs(c.net.checkMs)}) · ` +
      `${fmtInt(c.instantiations)} instantiations (net ${fmtInt(c.net.instantiations)}) · ` +
      `${fmtInt(c.types)} types · ${fmtInt(c.relations)} cached relations · ${fmtNum(c.memoryMB)}MB retained`
  );
  if (!c.profile) return w.toString();

  w.heading('Library types created by this case');
  w.table(
    [
      { title: 'declaration', value: (r) => r.name },
      { title: 'location', value: (r) => `src/${r.file}:${r.line}` },
      { title: 'types', value: (r) => fmtInt(r.count), align: 'right' },
      {
        title: 'share',
        value: (r) => pct(r.count / Math.max(1, c.profile.libraryTypes)),
        align: 'right'
      }
    ],
    c.profile.hotTypes.slice(0, 20)
  );

  w.heading('Hottest expressions (self time, sampled)');
  w.table(
    [
      { title: 'line', value: (r) => r.line, align: 'right' },
      { title: 'expression', value: (r) => r.text },
      { title: 'self', value: (r) => fmtMs(r.selfMs), align: 'right' },
      { title: 'total', value: (r) => fmtMs(r.totalMs), align: 'right' }
    ],
    c.profile.hotSpots
  );

  w.heading('Slowest assignability checks');
  w.table(
    [
      { title: 'source', value: (r) => r.source },
      { title: 'target', value: (r) => r.target },
      { title: 'time', value: (r) => fmtMs(r.ms), align: 'right' }
    ],
    c.profile.slowRelations
  );

  const kinds = Object.entries(c.profile.typeKinds).sort((a, b) => b[1] - a[1]);
  const total = kinds.reduce((a, [, n]) => a + n, 0);
  w.heading('Created types by kind');
  w.text(
    kinds
      .map(([k, n]) => `${k} ${fmtInt(n)} (${pct(n / total, 0)})`)
      .join(' · ')
  );
  return w.toString();
}

// ---------------------------------------------------------------------------
// Comparison
// ---------------------------------------------------------------------------

export function renderComparison(
  base,
  target,
  format = 'text',
  { threshold = 0.1, all = false } = {}
) {
  const w = new Writer(format);
  w.heading(`Comparison: ${base.name} → ${target.name}`, 1);
  w.text(
    `${base.name}: ${base.createdAt} · ${base.git.commit?.slice(0, 10) ?? '?'}${base.git.dirty ? ' (dirty)' : ''} · TS ${base.env.typescript} · Node ${base.env.node}`
  );
  w.text(
    `${target.name}: ${target.createdAt} · ${target.git.commit?.slice(0, 10) ?? '?'}${target.git.dirty ? ' (dirty)' : ''} · TS ${target.env.typescript} · Node ${target.env.node}`
  );

  const envDiff = ['typescript', 'node', 'cpu'].filter(
    (k) => base.env[k] !== target.env[k]
  );
  if (envDiff.length) {
    w.text();
    w.text(
      `⚠ Environment differs (${envDiff.join(', ')}). Instantiation/type counts are still comparable` +
        (envDiff.includes('typescript')
          ? ' only roughly (different TypeScript version)'
          : '') +
        ', timings are not.'
    );
  }

  const rows = [];
  for (const id of Object.keys(target.cases)) {
    const a = base.cases[id];
    const b = target.cases[id];
    if (!a || a.failed || b.failed) continue;
    const timeRatio = b.checkMs.median / a.checkMs.median;
    const noise =
      Math.max(
        a.checkMs.mad / a.checkMs.median,
        b.checkMs.mad / b.checkMs.median
      ) * 3;
    const timeSignificant =
      Math.abs(timeRatio - 1) > Math.max(threshold, noise);
    const instRatio = b.instantiations / Math.max(1, a.instantiations);
    const instSignificant = Math.abs(instRatio - 1) > 0.01;
    rows.push({
      id,
      a,
      b,
      timeRatio,
      timeSignificant,
      instRatio,
      instSignificant,
      typesRatio: b.types / Math.max(1, a.types)
    });
  }

  const onlyBase = Object.keys(base.cases).filter((id) => !target.cases[id]);
  const onlyTarget = Object.keys(target.cases).filter((id) => !base.cases[id]);

  const regressions = rows.filter(
    (r) =>
      (r.instSignificant && r.instRatio > 1) ||
      (r.timeSignificant && r.timeRatio > 1)
  );
  const improvements = rows.filter(
    (r) =>
      (r.instSignificant && r.instRatio < 1) ||
      (r.timeSignificant && r.timeRatio < 1)
  );

  // Cases whose instantiation count did not change most likely did not change
  // at all, so their time ratio estimates machine drift between the two runs.
  const unchanged = rows.filter((r) => r.instRatio === 1);
  const drift =
    unchanged.length >= 5 ? median(unchanged.map((r) => r.timeRatio)) : null;

  w.heading('Summary');
  w.list([
    `Check time (geometric mean over ${rows.length} cases): ${signedPct(geometricMean(rows.map((r) => r.timeRatio)))}`,
    `Instantiations (geometric mean): ${signedPct(geometricMean(rows.map((r) => r.instRatio)))}`,
    `Types (geometric mean): ${signedPct(geometricMean(rows.map((r) => r.typesRatio)))}`,
    `Total check time: ${fmtMs(sum(rows, (r) => r.a.checkMs.median))} → ${fmtMs(sum(rows, (r) => r.b.checkMs.median))}`,
    `Total instantiations: ${fmtInt(sum(rows, (r) => r.a.instantiations))} → ${fmtInt(sum(rows, (r) => r.b.instantiations))}`,
    `${regressions.length} cases got worse, ${improvements.length} got better (instantiations ±1%, time ±${pct(threshold, 0)} and above noise)`,
    ...(drift !== null
      ? [
          `Machine drift estimate: ${signedPct(drift)} (median time change of the ${unchanged.length} cases with identical instantiation counts). ` +
            `Time changes in that range are probably noise; instantiation counts are deterministic.`
        ]
      : [])
  ]);
  const listIds = (ids) =>
    ids.length > 10
      ? `${ids.slice(0, 10).join(', ')} and ${ids.length - 10} more`
      : ids.join(', ');
  if (onlyBase.length) w.text(`Removed cases: ${listIds(onlyBase)}`);
  if (onlyTarget.length) w.text(`New cases: ${listIds(onlyTarget)}`);

  const columns = [
    { title: 'case', value: (r) => r.id },
    {
      title: 'check',
      value: (r) =>
        `${fmtMs(r.a.checkMs.median)} → ${fmtMs(r.b.checkMs.median)}`,
      align: 'right'
    },
    {
      title: 'Δ time',
      value: (r) =>
        `${signedPct(r.timeRatio)}${r.timeSignificant ? (r.timeRatio > 1 ? ' ▲' : ' ▼') : ''}`,
      align: 'right'
    },
    {
      title: 'instantiations',
      value: (r) =>
        `${fmtInt(r.a.instantiations)} → ${fmtInt(r.b.instantiations)}`,
      align: 'right'
    },
    {
      title: 'Δ inst.',
      value: (r) =>
        `${signedPct(r.instRatio)}${r.instSignificant ? (r.instRatio > 1 ? ' ▲' : ' ▼') : ''}`,
      align: 'right'
    },
    { title: 'Δ types', value: (r) => signedPct(r.typesRatio), align: 'right' }
  ];

  if (regressions.length) {
    w.heading('Regressions');
    w.table(
      columns,
      regressions.sort(
        (x, y) => y.instRatio - x.instRatio || y.timeRatio - x.timeRatio
      )
    );
  }
  if (improvements.length) {
    w.heading('Improvements');
    w.table(
      columns,
      improvements.sort(
        (x, y) => x.instRatio - y.instRatio || x.timeRatio - y.timeRatio
      )
    );
  }

  // Scaling exponents
  const scalingRows = (target.summary.scaling ?? [])
    .map((t) => ({
      t,
      b: base.summary.scaling?.find((s) => s.family === t.family)
    }))
    .filter((r) => r.b);
  if (scalingRows.length) {
    w.heading('Scaling');
    w.table(
      [
        { title: 'family', value: (r) => r.t.family },
        {
          title: 'exponent',
          value: (r) =>
            `${fmtNum(r.b.exponent, 2)} → ${fmtNum(r.t.exponent, 2)}`,
          align: 'right'
        },
        {
          title: 'verdict',
          value: (r) => {
            const [before, after] = [
              describeExponent(r.b.exponent),
              describeExponent(r.t.exponent)
            ];
            return before === after ? after : `${before} → ${after}`;
          }
        },
        {
          title: 'limit',
          value: (r) =>
            `${r.b.limit ? r.b.limit.size : '-'} → ${r.t.limit ? r.t.limit.size : '-'}`
        },
        {
          title: 'largest variant inst.',
          value: (r) =>
            `${fmtInt(r.b.points.at(-1)?.instantiations)} → ${fmtInt(r.t.points.at(-1)?.instantiations)}`,
          align: 'right'
        }
      ],
      scalingRows
    );
  }

  // Library type movers, only over the cases both runs have in common.
  // Keyed by name + file (line numbers shift when code is edited).
  const sharedIds = rows
    .map((r) => r.id)
    .filter((id) => base.cases[id].profile && target.cases[id].profile);
  const typeTotals = (results) => {
    const totals = new Map();
    for (const id of sharedIds) {
      for (const t of results.cases[id].profile.hotTypes) {
        const key = `${t.name}@${t.file}`;
        const entry = totals.get(key) ?? {
          name: t.name,
          file: t.file,
          line: t.line,
          count: 0
        };
        entry.count += t.count;
        totals.set(key, entry);
      }
    }
    return totals;
  };
  const before = typeTotals(base);
  const after = typeTotals(target);
  const movers = [...new Set([...before.keys(), ...after.keys()])]
    .map((key) => ({ key, b: before.get(key), t: after.get(key) }))
    .map((r) => ({ ...r, delta: (r.t?.count ?? 0) - (r.b?.count ?? 0) }))
    .filter((r) => r.delta !== 0)
    .sort((x, y) => Math.abs(y.delta) - Math.abs(x.delta))
    .slice(0, 10);
  if (movers.length) {
    w.heading(
      `Library types created: biggest changes (${sharedIds.length} shared cases)`
    );
    w.table(
      [
        { title: 'declaration', value: (r) => (r.t ?? r.b).name },
        {
          title: 'location',
          value: (r) => `src/${(r.t ?? r.b).file}:${(r.t ?? r.b).line}`
        },
        {
          title: 'types',
          value: (r) =>
            `${r.b ? fmtInt(r.b.count) : '-'} → ${r.t ? fmtInt(r.t.count) : '-'}`,
          align: 'right'
        },
        {
          title: 'Δ',
          value: (r) => `${r.delta > 0 ? '+' : ''}${fmtInt(r.delta)}`,
          align: 'right'
        }
      ],
      movers
    );
  }

  w.heading(all ? 'All cases' : 'All changed cases');
  const shown = all
    ? rows
    : rows.filter((r) => r.timeSignificant || r.instSignificant);
  w.table(
    columns,
    shown.sort((x, y) => x.id.localeCompare(y.id))
  );

  return w.toString();
}

function sum(rows, fn) {
  return rows.reduce((s, r) => s + fn(r), 0);
}

export { median };
