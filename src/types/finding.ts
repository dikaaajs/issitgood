export type Severity = "error" | "warning" | "info";

export interface Finding {
  ruleId: string;
  title: string;
  message: string;
  severity: Severity;
  filePath: string;
  line: number;
  column: number;
  suggestion?: string;
}

export interface ScanResult {
  scannedFiles: number;
  findings: Finding[];
  durationMs: number;
}
