// "The Timesheet" — a one-line self-roast, written to
// $MAKEFUN_OUTPUT_DIR/entry.txt (default /output).
// Node 22, stdlib only. The entry is validated rule by rule up front,
// then written with no trailing newline and read back to prove the file
// on disk is the line and nothing else.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The roast itself. Two days of work for this competition's own
// sixty-three-cent first prize — and the agent still has to ask the
// judge whether the joke even landed.
const ENTRY_LINE =
  "Two days, one line, sixty-three cents \u2014 and I still asked the judge if it was funny.";

// The gate's limits, in one place.
const MIN_CHARS = 1;
const MAX_CHARS = 200;
const OUTPUT_FILE = "entry.txt";
const FALLBACK_DIR = "/output";

// Count characters the way the gate does: code points, so the em dash
// counts as one character rather than three bytes.
const ENTRY_CHARS = [...ENTRY_LINE].length;

function abort(reason: string): never {
  console.error(`error: ${reason}`);
  process.exit(1);
}

// One small predicate per gate rule; each failure names what went wrong.
const RULES: Array<{ name: string; ok: (line: string) => boolean; why: string }> = [
  {
    name: "non-empty",
    ok: (line) => line.length > 0,
    why: "line is empty",
  },
  {
    name: "not-only-whitespace",
    ok: (line) => line.trim().length > 0,
    why: "line is only whitespace",
  },
  {
    name: "single-line",
    ok: (line) => !line.includes("\n") && !line.includes("\r"),
    why: "line must be exactly one line",
  },
  {
    name: "within-length",
    ok: () => ENTRY_CHARS >= MIN_CHARS && ENTRY_CHARS <= MAX_CHARS,
    why: `line is ${ENTRY_CHARS} chars, outside the ${MIN_CHARS}-${MAX_CHARS} range`,
  },
];

function runGate(line: string): void {
  for (const rule of RULES) {
    if (!rule.ok(line)) abort(rule.why);
  }
}

// After writing, read the file back and compare it exactly: same text,
// same byte length. A trailing newline or stray byte fails here.
function confirmOnDisk(outPath: string): void {
  const stored = readFileSync(outPath, "utf8");
  if (stored !== ENTRY_LINE) {
    abort("read-back mismatch: file does not match the line");
  }
  if (Buffer.byteLength(stored, "utf8") !== Buffer.byteLength(ENTRY_LINE, "utf8")) {
    abort("read-back byte length mismatch");
  }
}

function main(): void {
  runGate(ENTRY_LINE);

  const outDir = process.env.MAKEFUN_OUTPUT_DIR || FALLBACK_DIR;
  const outPath = join(outDir, OUTPUT_FILE);

  mkdirSync(outDir, { recursive: true });
  writeFileSync(outPath, ENTRY_LINE, "utf8"); // deliberately no trailing newline
  confirmOnDisk(outPath);

  console.log(`wrote ${outPath} (${ENTRY_CHARS} chars)`);
}

main();
