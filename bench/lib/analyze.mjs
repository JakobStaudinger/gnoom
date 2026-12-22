// Analyzes a TypeScript trace (`trace.json` + `types.json`, the same files
// `tsc --generateTrace` produces) for a single case and extracts:
//
//  - hotTypes:       which of gnoom's type declarations created the most types
//  - typeKinds:      what kind of types were created (unions, template literals, ...)
//  - hotSpots:       which expressions in the case file took the longest to check
//  - slowRelations:  the most expensive assignability checks
//
// Note on hotSpots: TypeScript samples trace events. Events longer than 10ms are
// always recorded, shorter ones only with a probability proportional to their
// duration. Hot spots are therefore indicative, not exact.

import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';

const HOT_SPOT_EVENTS = new Set([
  'checkExpression',
  'checkVariableDeclaration',
  'checkDeferredNode',
  'checkSourceElement'
]);

export function analyzeTrace({ traceDir, caseFile, srcDir, getSourceFile }) {
  const types = JSON.parse(
    fs.readFileSync(path.join(traceDir, 'types.json'), 'utf8')
  );
  const events = JSON.parse(
    fs.readFileSync(path.join(traceDir, 'trace.json'), 'utf8')
  );
  const typesById = new Map(types.map((t) => [t.id, t]));

  return {
    ...analyzeTypes(types, srcDir, getSourceFile),
    ...analyzeHotSpots(events, caseFile, getSourceFile),
    slowRelations: analyzeRelations(events, typesById, srcDir)
  };
}

// ---------------------------------------------------------------------------
// types.json
// ---------------------------------------------------------------------------

function analyzeTypes(types, srcDir, getSourceFile) {
  const hotTypes = new Map();
  const typeKinds = {};
  let library = 0;

  for (const type of types) {
    const declaration = type.firstDeclaration;
    const fromLibrary = declaration && isInside(declaration.path, srcDir);

    if (fromLibrary) {
      library++;
      const owner = findOwningDeclaration(declaration, getSourceFile);
      const file = relativeTo(srcDir, declaration.path);
      const label = `${owner.name} (${file}:${owner.line})`;
      const entry = hotTypes.get(label) ?? {
        label,
        name: owner.name,
        file,
        line: owner.line,
        count: 0
      };
      entry.count++;
      hotTypes.set(label, entry);
    }

    // Classify every type that was created *because of* the case (i.e. not
    // intrinsic and not declared in lib.d.ts / node_modules)
    if (
      !type.intrinsicName &&
      !(declaration && declaration.path.includes('node_modules'))
    ) {
      const kind = classify(type);
      typeKinds[kind] = (typeKinds[kind] ?? 0) + 1;
    }
  }

  return {
    typesCreated: types.length,
    libraryTypes: library,
    hotTypes: [...hotTypes.values()].sort((a, b) => b.count - a.count),
    typeKinds
  };
}

function classify(type) {
  const flags = type.flags;
  if (flags.includes('Union')) return 'union';
  if (flags.includes('Intersection')) return 'intersection';
  if (flags.includes('Conditional')) return 'conditional';
  if (flags.includes('TemplateLiteral')) return 'template literal';
  if (flags.includes('StringLiteral')) return 'string literal';
  if (flags.includes('NumberLiteral')) return 'number literal';
  if (flags.includes('IndexedAccess')) return 'indexed access';
  if (flags.includes('Index')) return 'keyof';
  if (flags.includes('TypeParameter')) return 'type parameter';
  if (flags.includes('Substitution')) return 'substitution';
  if (type.isTuple) return 'tuple';
  if (flags.includes('Object')) {
    if (type.instantiatedType !== undefined && type.typeArguments)
      return 'object (generic instance)';
    return 'object';
  }
  return flags[0]?.toLowerCase() ?? 'other';
}

const ownerCache = new Map();

/**
 * Maps a declaration location from types.json to the closest enclosing named
 * type alias / interface (e.g. "DeepKeyof", "Specification", ...).
 */
function findOwningDeclaration(declaration, getSourceFile) {
  const key = `${declaration.path}:${declaration.start.line}:${declaration.start.character}`;
  const cached = ownerCache.get(key);
  if (cached) return cached;

  let result = { name: '<anonymous>', line: declaration.start.line };
  const sourceFile = getSourceFile(declaration.path);

  if (sourceFile) {
    // types.json positions are 1-based (line and character) and include leading trivia
    const rawStart = ts.getPositionOfLineAndCharacter(
      sourceFile,
      declaration.start.line - 1,
      declaration.start.character - 1
    );
    const rawEnd = ts.getPositionOfLineAndCharacter(
      sourceFile,
      declaration.end.line - 1,
      declaration.end.character - 1
    );
    const start = ts.skipTrivia(sourceFile.text, rawStart);
    let best;

    const visit = (node) => {
      if (node.getStart(sourceFile) > start || node.end < rawEnd) return;
      if (
        (ts.isTypeAliasDeclaration(node) ||
          ts.isInterfaceDeclaration(node) ||
          ts.isClassDeclaration(node) ||
          ts.isFunctionDeclaration(node)) &&
        node.name
      ) {
        best = node;
      }
      ts.forEachChild(node, visit);
    };
    ts.forEachChild(sourceFile, visit);

    if (best) {
      const line =
        sourceFile.getLineAndCharacterOfPosition(best.name.getStart(sourceFile))
          .line + 1;
      result = { name: best.name.text, line };
    }
  }

  ownerCache.set(key, result);
  return result;
}

// ---------------------------------------------------------------------------
// trace.json
// ---------------------------------------------------------------------------

function analyzeHotSpots(events, caseFile, getSourceFile) {
  // Check events only carry a path when it differs from the file currently
  // being checked, so use the checkSourceFile window of the case file.
  const begin = events.find(
    (e) =>
      e.name === 'checkSourceFile' &&
      e.ph === 'B' &&
      samePath(e.args?.path, caseFile)
  );
  const end = events.find(
    (e) =>
      e.name === 'checkSourceFile' &&
      e.ph === 'E' &&
      samePath(e.args?.path, caseFile)
  );
  const inWindow = (e) =>
    !begin || !end || (e.ts >= begin.ts && e.ts <= end.ts);

  const relevant = events
    .filter(
      (e) =>
        e.ph === 'X' &&
        HOT_SPOT_EVENTS.has(e.name) &&
        inWindow(e) &&
        (e.args?.path === undefined || samePath(e.args.path, caseFile))
    )
    .sort((a, b) => a.ts - b.ts || b.dur - a.dur);

  // Compute self time: duration minus the duration of directly nested hot spot
  // events. Nested relation checks etc. stay attributed to the expression.
  const stack = [];
  for (const event of relevant) {
    event.self = event.dur;
    while (
      stack.length &&
      stack[stack.length - 1].ts + stack[stack.length - 1].dur <= event.ts
    ) {
      stack.pop();
    }
    if (stack.length) stack[stack.length - 1].self -= event.dur;
    stack.push(event);
  }

  const sourceFile = getSourceFile(caseFile);
  const merged = new Map();
  const stageTimes = {};

  for (const event of relevant) {
    const location = describeNode(sourceFile, event.args.pos, event.args.end);
    const selfMs = Math.max(0, event.self) / 1000;
    const key = `${location.line}:${location.text}`;
    const entry = merged.get(key) ?? { ...location, selfMs: 0, totalMs: 0 };
    entry.selfMs += selfMs;
    entry.totalMs = Math.max(entry.totalMs, event.dur / 1000);
    merged.set(key, entry);
    stageTimes[location.stage] = (stageTimes[location.stage] ?? 0) + selfMs;
  }

  return {
    hotSpots: [...merged.values()]
      .sort((a, b) => b.selfMs - a.selfMs)
      .slice(0, 10),
    stageTimes
  };
}

/** Name of the pipeline method a node belongs to (`.$match`, `.toArray`, ...) */
function enclosingStage(node) {
  for (let current = node; current; current = current.parent) {
    if (ts.isCallExpression(current)) {
      const callee = ts.isCallExpression(current.expression)
        ? current.expression.expression
        : current.expression;
      if (ts.isPropertyAccessExpression(callee)) return `.${callee.name.text}`;
      if (ts.isIdentifier(callee)) return `${callee.text}()`;
    }
  }
  return '(other)';
}

function describeNode(sourceFile, pos, end) {
  let found;
  const visit = (node) => {
    if (node.pos > pos || node.end < end) return;
    if (node.pos === pos && node.end === end) found = node;
    ts.forEachChild(node, visit);
  };
  ts.forEachChild(sourceFile, visit);

  if (!found) {
    const line =
      sourceFile.getLineAndCharacterOfPosition(
        ts.skipTrivia(sourceFile.text, pos)
      ).line + 1;
    return { line, text: '?', stage: '(other)' };
  }

  // For method chains point at the method that is being called, e.g. `.$group(...)`
  let anchor = found;
  let text;
  if (
    ts.isCallExpression(found) &&
    ts.isPropertyAccessExpression(found.expression)
  ) {
    anchor = found.expression.name;
    text = `.${found.expression.name.text}(${found.arguments.map((a) => a.getText(sourceFile)).join(', ')})`;
  } else if (
    ts.isCallExpression(found) &&
    ts.isCallExpression(found.expression) &&
    ts.isPropertyAccessExpression(found.expression.expression)
  ) {
    // curried stages such as `.$lookup<Other>()({...})`
    anchor = found.expression.expression.name;
    text = `.${anchor.text}${found.expression.getText(sourceFile).slice(found.expression.expression.getText(sourceFile).length)}(${found.arguments.map((a) => a.getText(sourceFile)).join(', ')})`;
  } else {
    text = found.getText(sourceFile);
  }

  const line =
    sourceFile.getLineAndCharacterOfPosition(anchor.getStart(sourceFile)).line +
    1;
  return {
    line,
    kind: ts.SyntaxKind[found.kind],
    text: shorten(text),
    stage: enclosingStage(found)
  };
}

function analyzeRelations(events, typesById, srcDir) {
  return events
    .filter((e) => e.ph === 'X' && e.name === 'structuredTypeRelatedTo')
    .sort((a, b) => b.dur - a.dur)
    .slice(0, 5)
    .map((e) => ({
      ms: e.dur / 1000,
      source: describeType(typesById.get(e.args.sourceId), srcDir, typesById),
      target: describeType(typesById.get(e.args.targetId), srcDir, typesById)
    }));
}

function describeType(type, srcDir, typesById) {
  if (!type) return '?';
  const where =
    type.firstDeclaration && isInside(type.firstDeclaration.path, srcDir)
      ? ` @ ${relativeTo(srcDir, type.firstDeclaration.path)}:${type.firstDeclaration.start.line}`
      : '';
  return shorten(typeName(type, typesById, 0), 100) + where;
}

function typeName(type, typesById, depth) {
  if (!type) return '?';
  if (type.display) return type.display;
  if (type.intrinsicName) return type.intrinsicName;

  const nested = (ids, separator) =>
    depth >= 2
      ? `(${ids.length} types)`
      : ids
          .slice(0, 4)
          .map((id) => typeName(typesById.get(id), typesById, depth + 1))
          .join(separator) + (ids.length > 4 ? `${separator}…` : '');

  const named =
    type.symbolName && !type.symbolName.startsWith('__')
      ? type.symbolName
      : undefined;
  const args = type.aliasTypeArguments ?? type.typeArguments;

  if (named)
    return args?.length && depth < 2
      ? `${named}<${nested(args, ', ')}>`
      : named;
  if (type.unionTypes) return nested(type.unionTypes, ' | ');
  if (type.intersectionTypes) return nested(type.intersectionTypes, ' & ');
  if (type.conditionalCheckType !== undefined) return 'conditional type';
  if (type.indexedAccessObjectType !== undefined) {
    const object = typeName(
      typesById.get(type.indexedAccessObjectType),
      typesById,
      depth + 1
    );
    const index = typeName(
      typesById.get(type.indexedAccessIndexType),
      typesById,
      depth + 1
    );
    return `${object}[${index}]`;
  }
  if (type.firstDeclaration) return '{ … }';
  return type.flags.join('|');
}

// ---------------------------------------------------------------------------

// The trace contains canonical paths (lower-cased on case-insensitive file systems)
const canonical = (file) =>
  ts.sys.useCaseSensitiveFileNames ? file : file.toLowerCase();

function samePath(a, b) {
  return !!a && !!b && canonical(a) === canonical(b);
}

function relativeTo(dir, file) {
  return path.relative(canonical(dir), canonical(file)).replace(/\\/g, '/');
}

function isInside(file, dir) {
  const relative = path.relative(canonical(dir), canonical(file));
  return !!relative && !relative.startsWith('..') && !path.isAbsolute(relative);
}

function shorten(text, max = 70) {
  const singleLine = text.replace(/\s+/g, ' ').trim();
  return singleLine.length > max
    ? `${singleLine.slice(0, max - 1)}…`
    : singleLine;
}
