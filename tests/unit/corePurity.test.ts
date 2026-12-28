import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const CORE_DIR = path.resolve(process.cwd(), "src/core");

const FORBIDDEN_PATTERNS: readonly { label: string; regex: RegExp }[] = [
  { label: "react import", regex: /from\s+["']react["']/ },
  { label: "next import", regex: /from\s+["']next(?:\/|["'])/ },
  { label: "dexie import", regex: /from\s+["']dexie(?:[-"'])/ },
  { label: "window global", regex: /\bwindow\b/ },
  { label: "document global", regex: /\bdocument\b/ },
  { label: "localStorage global", regex: /\blocalStorage\b/ },
  { label: "navigator global", regex: /\bnavigator\b/ },
  { label: "crypto.randomUUID", regex: /\bcrypto\.randomUUID\b/ },
  { label: "Date.now clock read", regex: /\bDate\.now\s*\(/ },
];

function collectTsFiles(dir: string): string[] {
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectTsFiles(fullPath));
    } else if (entry.name.endsWith(".ts") || entry.name.endsWith(".tsx")) {
      results.push(fullPath);
    }
  }
  return results;
}

describe("src/core portability guard", () => {
  it("contains zero browser, DOM, React, Next.js, Dexie, clock, or UUID imports", () => {
    const files = collectTsFiles(CORE_DIR);
    expect(files.length).toBeGreaterThanOrEqual(8);

    const violations: string[] = [];
    for (const file of files) {
      const content = fs.readFileSync(file, "utf8");
      // Strip single-line and block comments so explanatory docstrings don't false-positive.
      const stripped = content
        .replace(/\/\*[\s\S]*?\*\//g, "")
        .replace(/\/\/.*$/gm, "");
      for (const pattern of FORBIDDEN_PATTERNS) {
        if (pattern.regex.test(stripped)) {
          violations.push(`${path.relative(process.cwd(), file)}: ${pattern.label}`);
        }
      }
    }

    expect(violations).toEqual([]);
  });
});
