import fg from "fast-glob";
import ts from "typescript";
import { resolve } from "node:path";
import { performance } from "node:perf_hooks";
import { runRules } from "./rules.js";
import type { ScanResult } from "../types/finding.js";

export async function scanProject(cwd = process.cwd()): Promise<ScanResult> {
  const startedAt = performance.now();
  const root = resolve(cwd);
  const files = await fg(["**/*.{tsx,jsx}"], {
    cwd: root,
    ignore: ["**/node_modules/**", "**/.next/**", "**/dist/**", "**/build/**", "**/coverage/**"],
    onlyFiles: true,
    unique: true
  });
  const findings = files.flatMap((file) => {
    const source = ts.sys.readFile(resolve(root, file));
    if (source === undefined) return [];
    const kind = file.endsWith(".tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.JSX;
    return runRules(ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, kind));
  });
  return { scannedFiles: files.length, findings, durationMs: Math.round(performance.now() - startedAt) };
}
