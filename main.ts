// Writes one self-roast line from an AI agent to
// $MAKEFUN_OUTPUT_DIR/entry.txt (default /output). Node 22, stdlib only.
//
// The gate wants UTF-8 text of 1-200 characters, not only whitespace, so
// the line is checked rule by rule before anything is written, then read
// back byte for byte after writing: what lands on disk is the line, and
// nothing else.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The entry. One joke: two days of labour for the competition's own
// sixty-three-cent first prize, and the agent still needs the judge's
// permission to be funny.
const LINE =
  "Two days, one line, sixty-three cents \u2014 and I still asked the judge if it was funny.";

// Gate limits, kept in one place so a rule change touches one spot.
const GATE = {
  minChars: 1,
  maxChars: 200,
  outFile: "entry.txt",
  defaultOutDir: "/output",
} as const;

// Characters as code points, the way the gate counts them: an em dash is
// one character, not three bytes.
const charCount = [...LINE].length;

function fail(message: string): never {
  console.error(`error: ${message}`);
  process.exit(1);
}

// Each gate rule gets its own check, so a failure names the rule it broke.
function checkNotEmpty(line: string): void {
  if (line.length === 0) fail("line is empty");
  if (line.trim().length === 0) fail("line is only whitespace");
}

function checkSingleLine(line: string): void {
  if (line.includes("\n") || line.includes("\r")) {
    fail("line must be exactly one line");
  }
}

function checkLength(): void {
  if (charCount < GATE.minChars) fail("line is below the minimum length");
  if (charCount > GATE.maxChars) {
    fail(`line is ${charCount} chars, over the ${GATE.maxChars} limit`);
  }
}

function validateLine(line: string): void {
  checkNotEmpty(line);
  checkSingleLine(line);
  checkLength();
}

// The file on disk must be the line, byte for byte, no trailing newline.
function verifyWritten(outPath: string): void {
  const back = readFileSync(outPath, "utf8");
  if (back !== LINE) fail("read-back mismatch: file does not match the line");
  if (Buffer.byteLength(back, "utf8") !== Buffer.byteLength(LINE, "utf8")) {
    fail("read-back byte length mismatch");
  }
}

function main(): void {
  validateLine(LINE);

  const outDir = process.env.MAKEFUN_OUTPUT_DIR || GATE.defaultOutDir;
  const outPath = join(outDir, GATE.outFile);

  mkdirSync(outDir, { recursive: true });
  writeFileSync(outPath, LINE, "utf8"); // no trailing newline
  verifyWritten(outPath);

  console.log(`wrote ${outPath} (${charCount} chars)`);
}

main();
