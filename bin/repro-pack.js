#!/usr/bin/env node

import { readFile, writeFile } from "node:fs/promises";
import { createInterface } from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import { buildReproPackMarkdown, VERSION } from "../src/index.js";

async function main() {
  const args = parseArgs(process.argv.slice(2));

  if (args.help) {
    printHelp();
    return;
  }

  if (args.version) {
    console.log(VERSION);
    return;
  }

  const report = args.input
    ? JSON.parse(await readFile(args.input, "utf8"))
    : await promptForReport();

  const markdown = buildReproPackMarkdown(report);

  if (args.stdout) {
    process.stdout.write(markdown);
    return;
  }

  const outputPath = args.output || "repro-pack.md";
  await writeFile(outputPath, markdown, "utf8");
  console.log(`Wrote ${outputPath}`);
}

function parseArgs(args) {
  const parsed = {
    input: "",
    output: "",
    stdout: false,
    help: false,
    version: false
  };

  for (let index = 0; index < args.length; index += 1) {
    const arg = args[index];
    if (arg === "--help" || arg === "-h") parsed.help = true;
    else if (arg === "--version" || arg === "-v") parsed.version = true;
    else if (arg === "--stdout") parsed.stdout = true;
    else if (arg === "--input") parsed.input = args[++index] || "";
    else if (arg === "--output") parsed.output = args[++index] || "";
    else throw new Error(`Unknown argument: ${arg}`);
  }

  return parsed;
}

async function promptForReport() {
  const rl = createInterface({ input, output });

  try {
    const title = await rl.question("Issue title: ");
    const body = await rl.question("Short problem summary: ");
    const projectVersion = await rl.question("Project version: ");
    const os = await rl.question("Operating system: ");
    const runtime = await rl.question("Runtime: ");
    const packageManager = await rl.question("Package manager: ");
    const stepsRaw = await rl.question("Reproduction steps, separated by semicolons: ");
    const expected = await rl.question("Expected behavior: ");
    const actual = await rl.question("Actual behavior: ");
    const logs = await rl.question("Logs or error message, optional: ");

    return {
      title,
      body,
      projectVersion,
      environment: { os, runtime, packageManager },
      steps: stepsRaw.split(";").map((step) => step.trim()).filter(Boolean),
      expected,
      actual,
      logs
    };
  } finally {
    rl.close();
  }
}

function printHelp() {
  console.log(`Repro Pack CLI ${VERSION}

Generate a local maintainer-ready reproduction pack.

Usage:
  repro-pack --input examples/incomplete-bug.json --output repro-pack.md
  repro-pack --input examples/incomplete-bug.json --stdout
  repro-pack

Options:
  --input <path>   Read a JSON bug report.
  --output <path>  Write Markdown to a file. Defaults to repro-pack.md.
  --stdout         Print Markdown to stdout.
  --version        Print version.
  --help           Show this help.
`);
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
