#!/usr/bin/env node
import { Command } from "commander";
import { scanProject } from "../core/scanner.js";
import { formatTerminal } from "../reporters/terminal.js";

const program = new Command();
program.name("issitgood").description("A UI quality checker for React projects.").version("0.1.0");

program.command("scan")
  .description("Scan a React project for common UI issues.")
  .argument("[path]", "project directory", ".")
  .option("--json", "print machine-readable JSON")
  .action(async (path: string, options: { json?: boolean }) => {
    try {
      const result = await scanProject(path);
      console.log(options.json ? JSON.stringify(result, null, 2) : formatTerminal(result));
      if (result.findings.some((item) => item.severity === "error")) process.exitCode = 1;
    } catch (error) {
      console.error("Scan failed:", error instanceof Error ? error.message : error);
      process.exitCode = 2;
    }
  });

await program.parseAsync(process.argv);
