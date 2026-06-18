import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";

import {
  analyzeReproReport,
  buildReproPackMarkdown,
  findSensitiveContent,
  normalizeReport
} from "../src/index.js";

test("normalizes report input without reading project files", () => {
  const report = normalizeReport({
    title: "Crash",
    environment: "Windows 11",
    steps: "1. Open app\n2. Export CSV"
  });

  assert.equal(report.environment.os, "Windows 11");
  assert.deepEqual(report.steps, ["Open app", "Export CSV"]);
});

test("detects missing reproduction evidence in weak bug reports", () => {
  const analysis = analyzeReproReport({
    title: "App crashes",
    body: "It crashes",
    actual: "It closes"
  });

  assert.equal(analysis.action, "request-repro-pack");
  assert.ok(analysis.missing.includes("project version"));
  assert.ok(analysis.missing.includes("environment"));
  assert.ok(analysis.missing.includes("reproduction steps"));
  assert.ok(analysis.missing.includes("expected behavior"));
});

test("flags secret-looking logs and avoids echoing risky text", () => {
  const markdown = buildReproPackMarkdown({
    title: "Startup fails",
    projectVersion: "1.0.0",
    environment: { os: "Linux", runtime: "Node.js 24" },
    steps: ["Set config", "Run app"],
    expected: "App starts",
    actual: "App fails",
    logs: "API_KEY=secret-token-value"
  });

  assert.match(markdown, /Potentially sensitive content was detected/);
  assert.match(markdown, /logs: environment variable assignment/);
  assert.doesNotMatch(markdown, /secret-token-value/);
});

test("classifies security-sensitive reports for private routing", () => {
  const analysis = analyzeReproReport({
    title: "Possible auth bypass vulnerability",
    body: "This may allow auth bypass",
    projectVersion: "1.0.0",
    environment: { os: "Linux" },
    steps: ["Open login", "Try bypass"],
    expected: "Access denied",
    actual: "Access granted"
  });

  assert.equal(analysis.reportType, "security-sensitive");
  assert.equal(analysis.action, "route-private-security");
});

test("writes local markdown from the CLI", () => {
  const dir = mkdtempSync(join(tmpdir(), "repro-pack-cli-"));
  const outputPath = join(dir, "pack.md");

  try {
    execFileSync(process.execPath, [
      "bin/repro-pack.js",
      "--input",
      "examples/incomplete-bug.json",
      "--output",
      outputPath
    ], { cwd: process.cwd() });

    const markdown = readFileSync(outputPath, "utf8");
    assert.match(markdown, /# Repro Pack/);
    assert.match(markdown, /No external APIs were called/);
    assert.match(markdown, /reproduction steps/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("prints markdown to stdout from the CLI", () => {
  const output = execFileSync(process.execPath, [
    "bin/repro-pack.js",
    "--input",
    "examples/incomplete-bug.json",
    "--stdout"
  ], { cwd: process.cwd(), encoding: "utf8" });

  assert.match(output, /# Repro Pack/);
  assert.match(output, /Generated locally/);
});

test("sensitive content helper reports field and reason", () => {
  const risks = findSensitiveContent(normalizeReport({
    logs: "PAYMENT_SECRET=example-secret-value"
  }));

  assert.equal(risks[0].field, "logs");
  assert.equal(risks[0].reason, "environment variable assignment");
});
