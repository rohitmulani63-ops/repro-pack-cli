export const VERSION = "0.1.0";

const REQUIRED_FIELDS = [
  { key: "title", label: "clear title" },
  { key: "projectVersion", label: "project version" },
  { key: "environment", label: "environment" },
  { key: "steps", label: "reproduction steps" },
  { key: "expected", label: "expected behavior" },
  { key: "actual", label: "actual behavior" }
];

const SECRET_PATTERNS = [
  { name: "environment variable assignment", pattern: /\b[A-Z][A-Z0-9_]{2,}\s*=\s*['"]?[^'"\s]{8,}/i },
  { name: "API key", pattern: /\b(api[_-]?key|secret|token|password)\b\s*[:=]\s*['"]?[A-Za-z0-9_\-./]{8,}/i },
  { name: "private key", pattern: /-----BEGIN [A-Z ]*PRIVATE KEY-----/i },
  { name: "GitHub token", pattern: /\bgh[pousr]_[A-Za-z0-9_]{20,}\b/ },
  { name: "OpenAI key", pattern: /\bsk-[A-Za-z0-9_-]{20,}\b/ },
  { name: "email address", pattern: /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i }
];

export function normalizeReport(input = {}) {
  const report = typeof input === "object" && input !== null ? input : {};
  return {
    title: stringValue(report.title),
    body: stringValue(report.body),
    projectVersion: stringValue(report.projectVersion ?? report.version),
    environment: normalizeEnvironment(report.environment),
    steps: normalizeSteps(report.steps),
    expected: stringValue(report.expected),
    actual: stringValue(report.actual),
    logs: stringValue(report.logs ?? report.error),
    minimalReproduction: stringValue(report.minimalReproduction ?? report.reproduction),
    notes: stringValue(report.notes)
  };
}

export function analyzeReproReport(input = {}) {
  const report = normalizeReport(input);
  const missing = detectMissingEvidence(report);
  const risks = findSensitiveContent(report);
  const reportType = classifyReport(report);
  const action = reportType === "security-sensitive"
    ? "route-private-security"
    : missing.length > 0
      ? "request-repro-pack"
      : "ready-for-maintainer-review";

  return {
    report,
    reportType,
    action,
    missing,
    risks,
    score: scoreReport(missing, risks)
  };
}

export function buildReproPackMarkdown(input = {}, options = {}) {
  const analysis = analyzeReproReport(input);
  const { report, missing, risks, reportType, action, score } = analysis;
  const includeRiskyLogs = options.includeRiskyLogs === true && risks.length === 0;
  const lines = [];

  lines.push("# Repro Pack");
  lines.push("");
  lines.push("Generated locally by Repro Pack CLI.");
  lines.push("");
  lines.push("## Maintainer Summary");
  lines.push("");
  lines.push(`- Title: ${safeInline(report.title || "Not provided")}`);
  lines.push(`- Likely type: ${reportType}`);
  lines.push(`- Action: ${action}`);
  lines.push(`- Repro readiness score: ${score}/100`);
  lines.push("");

  lines.push("## Missing Evidence");
  lines.push("");
  if (missing.length === 0) {
    lines.push("- None. This report has the core reproduction fields maintainers usually need.");
  } else {
    for (const item of missing) {
      lines.push(`- ${item}`);
    }
  }
  lines.push("");

  lines.push("## Environment");
  lines.push("");
  lines.push(`- Project version: ${safeInline(report.projectVersion || "Not provided")}`);
  lines.push(`- OS: ${safeInline(report.environment.os || "Not provided")}`);
  lines.push(`- Runtime: ${safeInline(report.environment.runtime || "Not provided")}`);
  lines.push(`- Package manager: ${safeInline(report.environment.packageManager || "Not provided")}`);
  lines.push("");

  lines.push("## Reproduction Steps");
  lines.push("");
  if (report.steps.length === 0) {
    lines.push("1. Not provided yet.");
  } else {
    report.steps.forEach((step, index) => {
      lines.push(`${index + 1}. ${safeLine(step)}`);
    });
  }
  lines.push("");

  lines.push("## Expected Behavior");
  lines.push("");
  lines.push(report.expected ? safeParagraph(report.expected) : "Not provided yet.");
  lines.push("");

  lines.push("## Actual Behavior");
  lines.push("");
  lines.push(report.actual ? safeParagraph(report.actual) : "Not provided yet.");
  lines.push("");

  if (report.minimalReproduction) {
    lines.push("## Minimal Reproduction");
    lines.push("");
    lines.push(safeParagraph(report.minimalReproduction));
    lines.push("");
  }

  lines.push("## Logs Or Error");
  lines.push("");
  if (!report.logs) {
    lines.push("Not provided yet.");
  } else if (risks.length > 0 && !includeRiskyLogs) {
    lines.push("Logs were provided, but this pack detected secret-looking content. Review and redact locally before sharing.");
  } else {
    lines.push("```text");
    lines.push(report.logs.trim());
    lines.push("```");
  }
  lines.push("");

  lines.push("## Safety Review");
  lines.push("");
  if (risks.length === 0) {
    lines.push("- No obvious secret-looking content was detected by local pattern checks.");
  } else {
    lines.push("- Review before posting. Potentially sensitive content was detected:");
    for (const risk of risks) {
      lines.push(`  - ${risk.field}: ${risk.reason}`);
    }
  }
  lines.push("");
  lines.push("- [ ] I checked this does not include secrets, tokens, private keys, cookies, passwords, or customer data.");
  lines.push("- [ ] I checked this is safe to post publicly.");
  lines.push("- [ ] I confirmed these steps reproduce the problem as written.");
  lines.push("");
  lines.push("## No-Cost Boundary");
  lines.push("");
  lines.push("- Generated locally.");
  lines.push("- No external APIs were called.");
  lines.push("- No files were uploaded.");
  lines.push("- No contributor code was executed.");
  lines.push("");

  return `${lines.join("\n").trim()}\n`;
}

export function detectMissingEvidence(report) {
  const missing = [];

  for (const field of REQUIRED_FIELDS) {
    if (field.key === "environment") {
      if (!report.environment.os && !report.environment.runtime && !report.environment.packageManager) {
        missing.push(field.label);
      }
      continue;
    }

    if (field.key === "steps") {
      if (!Array.isArray(report.steps) || report.steps.length < 2) {
        missing.push(field.label);
      }
      continue;
    }

    if (!report[field.key]) {
      missing.push(field.label);
    }
  }

  const text = `${report.title} ${report.body} ${report.actual}`.toLowerCase();
  if (/\b(crash|error|exception|failed|fails|traceback|stack)\b/.test(text) && !report.logs) {
    missing.push("logs or error message");
  }

  return missing;
}

export function findSensitiveContent(report) {
  const checks = {
    title: report.title,
    body: report.body,
    projectVersion: report.projectVersion,
    environment: Object.values(report.environment).join("\n"),
    steps: report.steps.join("\n"),
    expected: report.expected,
    actual: report.actual,
    logs: report.logs,
    minimalReproduction: report.minimalReproduction,
    notes: report.notes
  };

  const risks = [];
  for (const [field, value] of Object.entries(checks)) {
    if (!value) continue;
    for (const secret of SECRET_PATTERNS) {
      if (secret.pattern.test(value)) {
        risks.push({ field, reason: secret.name });
      }
    }
  }

  return risks;
}

export function classifyReport(report) {
  const text = `${report.title} ${report.body} ${report.actual} ${report.logs}`.toLowerCase();
  if (/\b(vulnerability|exploit|auth bypass|credential leak|token leak|xss|csrf|sql injection|rce)\b/.test(text)) {
    return "security-sensitive";
  }
  if (/\b(how do i|question|support|help me)\b/.test(text)) {
    return "support-question";
  }
  return "bug";
}

function scoreReport(missing, risks) {
  const missingPenalty = Math.min(70, missing.length * 10);
  const riskPenalty = Math.min(30, risks.length * 15);
  return Math.max(0, 100 - missingPenalty - riskPenalty);
}

function normalizeEnvironment(environment) {
  if (typeof environment === "string") {
    return { os: environment.trim(), runtime: "", packageManager: "" };
  }

  const value = typeof environment === "object" && environment !== null ? environment : {};
  return {
    os: stringValue(value.os ?? value.operatingSystem),
    runtime: stringValue(value.runtime ?? value.node ?? value.python),
    packageManager: stringValue(value.packageManager ?? value.package_manager)
  };
}

function normalizeSteps(steps) {
  if (Array.isArray(steps)) {
    return steps.map(stringValue).filter(Boolean);
  }

  if (typeof steps === "string") {
    return steps
      .split(/\r?\n/)
      .map((line) => line.replace(/^\s*(?:[-*]|\d+[.)])\s*/, "").trim())
      .filter(Boolean);
  }

  return [];
}

function stringValue(value) {
  return typeof value === "string" ? value.trim() : "";
}

function safeInline(value) {
  return String(value).replace(/\s+/g, " ").replace(/\|/g, "\\|").trim();
}

function safeLine(value) {
  return safeInline(value).replace(/^#/, "\\#");
}

function safeParagraph(value) {
  return String(value).trim();
}
