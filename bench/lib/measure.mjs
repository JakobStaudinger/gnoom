// In-process type-check measurement using the TypeScript compiler API.
//
// Every measurement builds a fresh Program + TypeChecker for exactly one case
// file, so no type information is shared between cases or iterations. Parsed
// source files (lib.d.ts, gnoom's src, the case itself) are cached and reused:
// parsing and binding are not what we want to measure.
//
// What is measured is `program.getSemanticDiagnostics(caseFile)`, i.e. the
// work the checker has to do to fully check the case file. Gnoom's own source
// files are only checked as far as the case requires, just like in an editor
// or a consumer project.

import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';

export function createEnvironment(tsconfigPath) {
  const parsed = ts.getParsedCommandLineOfConfigFile(
    tsconfigPath,
    {},
    {
      ...ts.sys,
      onUnRecoverableConfigFileDiagnostic(diagnostic) {
        throw new Error(formatDiagnostic(diagnostic));
      }
    }
  );

  if (!parsed) {
    throw new Error(`Could not read ${tsconfigPath}`);
  }

  const options = { ...parsed.options, noEmit: true };
  const host = ts.createCompilerHost(options, true);
  const sourceFileCache = new Map();
  const getSourceFile = host.getSourceFile.bind(host);

  host.getSourceFile = (
    fileName,
    languageVersionOrOptions,
    onError,
    shouldCreate
  ) => {
    const languageVersion =
      typeof languageVersionOrOptions === 'object'
        ? `${languageVersionOrOptions.languageVersion}:${languageVersionOrOptions.impliedNodeFormat}`
        : languageVersionOrOptions;
    const key = `${fileName}|${languageVersion}`;
    let sourceFile = sourceFileCache.get(key);

    if (!sourceFile) {
      sourceFile = getSourceFile(
        fileName,
        languageVersionOrOptions,
        onError,
        shouldCreate
      );
      sourceFileCache.set(key, sourceFile);
    }

    return sourceFile;
  };

  const moduleResolutionCache = ts.createModuleResolutionCache(
    host.getCurrentDirectory(),
    (fileName) => host.getCanonicalFileName(fileName),
    options
  );
  host.resolveModuleNameLiterals = (
    literals,
    containingFile,
    redirect,
    compilerOptions
  ) =>
    literals.map((literal) =>
      ts.resolveModuleName(
        literal.text,
        containingFile,
        compilerOptions,
        host,
        moduleResolutionCache,
        redirect
      )
    );

  return {
    options,
    host,
    typescriptVersion: ts.version,
    /** Drop the cached version of a file (e.g. after regenerating it) */
    invalidate(fileName) {
      for (const key of sourceFileCache.keys()) {
        if (key.startsWith(`${fileName}|`)) sourceFileCache.delete(key);
      }
    }
  };
}

function checkerCounters(checker) {
  const relations = checker.getRelationCacheSizes();
  return {
    types: checker.getTypeCount(),
    instantiations: checker.getInstantiationCount(),
    symbols: checker.getSymbolCount(),
    relations: Object.values(relations).reduce((a, b) => a + b, 0)
  };
}

const gc = globalThis.gc ?? (() => {});

/**
 * Type-checks a single case file once and returns the raw metrics.
 */
export function measureOnce(env, file, { traceDir } = {}) {
  if (traceDir) {
    fs.rmSync(traceDir, { recursive: true, force: true });
    ts.startTracing('project', traceDir);
  }

  try {
    const program = ts.createProgram({
      rootNames: [file],
      options: env.options,
      host: env.host
    });
    const sourceFile = program.getSourceFile(file);

    if (!sourceFile) {
      throw new Error(`Could not load ${file}`);
    }

    const checker = program.getTypeChecker();
    const before = checkerCounters(checker);

    gc();
    const heapBefore = process.memoryUsage().heapUsed;

    const start = performance.now();
    const diagnostics = [
      ...program.getSyntacticDiagnostics(sourceFile),
      ...program.getSemanticDiagnostics(sourceFile)
    ];
    const checkMs = performance.now() - start;

    const after = checkerCounters(checker);
    gc();
    const heapAfter = process.memoryUsage().heapUsed;

    return {
      checkMs,
      types: after.types - before.types,
      instantiations: after.instantiations - before.instantiations,
      symbols: after.symbols - before.symbols,
      relations: after.relations - before.relations,
      memoryMB: Math.max(0, (heapAfter - heapBefore) / 1024 / 1024),
      diagnostics: diagnostics.map(formatDiagnostic),
      sourceFile,
      program
    };
  } finally {
    if (traceDir) {
      ts.tracing?.stopTracing();
    }
  }
}

export function formatDiagnostic(diagnostic) {
  const message = ts.flattenDiagnosticMessageText(diagnostic.messageText, '\n');

  if (diagnostic.file && diagnostic.start !== undefined) {
    const { line, character } = diagnostic.file.getLineAndCharacterOfPosition(
      diagnostic.start
    );
    return `${path.relative(process.cwd(), diagnostic.file.fileName)}:${line + 1}:${character + 1} - TS${diagnostic.code}: ${message}`;
  }

  return `TS${diagnostic.code}: ${message}`;
}
