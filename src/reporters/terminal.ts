import pc from "picocolors";
import type { ScanResult } from "../types/finding.js";

export function formatTerminal(result: ScanResult): string {
  const errors = result.findings.filter((item) => item.severity === "error").length;
  const warnings = result.findings.filter((item) => item.severity === "warning").length;
  const info = result.findings.filter((item) => item.severity === "info").length;
  const score = Math.max(0, 100 - errors * 10 - warnings * 5 - info * 2);
  const lines = [
    pc.bold("issitgood"), "",
    "Scanned " + result.scannedFiles + " file(s) in " + result.durationMs + "ms.",
    pc.red(errors + " errors") + "  " + pc.yellow(warnings + " warnings") + "  " + pc.cyan(info + " suggestions"),
    "UI Quality: " + pc.bold(score + "/100"), ""
  ];
  for (const item of result.findings) {
    const color = item.severity === "error" ? pc.red : item.severity === "warning" ? pc.yellow : pc.cyan;
    lines.push(color(item.severity.toUpperCase()) + " " + pc.bold(item.ruleId) + " " + item.title);
    lines.push("  " + item.filePath + ":" + item.line + ":" + item.column);
    lines.push("  " + item.message);
    if (item.suggestion) lines.push("  " + pc.dim("Fix: " + item.suggestion));
    lines.push("");
  }
  if (result.findings.length === 0) lines.push(pc.green("No issues found. Nice work!"));
  return lines.join("\n");
}
