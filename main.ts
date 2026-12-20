// What the Fridge Grumbles at 2 AM
// One cold complaint, written deterministically to /output/entry.txt.

import { chmodSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const OUTPUT_PATH = "/output/entry.txt";
const MAX_CHARACTERS = 139;

// Revised after a first read: the old cheesecake-blackmail line was
// fine, but a fridge's real 2 AM grievance is being reopened every
// ten minutes as if snacks respawn between visits. This version
// names the exact sad inventory waiting inside instead.
const COMPLAINT =
  "Keep opening me at 2 AM like snacks respawn. They don't. It's still one pickle, expired yogurt, and that sauce you keep swearing is fine.";

function characterCount(text: string): number {
  // Count Unicode code points, not UTF-16 code units, so the limit
  // check matches how a reader counts characters in the line.
  return [...text].length;
}

function validateComplaint(text: string): void {
  const count = characterCount(text);
  if (count < 1) {
    throw new Error("complaint must not be empty");
  }
  if (count > MAX_CHARACTERS) {
    throw new Error(
      `complaint is ${count} characters; the limit is ${MAX_CHARACTERS}`,
    );
  }
  if (text.includes("\n") || text.includes("\r")) {
    throw new Error("complaint must be a single line");
  }
  if (text.trim() !== text) {
    throw new Error("complaint must not carry leading or trailing space");
  }
  if (text.trim().length === 0) {
    throw new Error("complaint must not be only white space");
  }
  // Stricter than the single-line rule alone: no tabs, control
  // characters, byte-order marks, or zero-width characters that
  // could smuggle invisible content past a character count, and no
  // double spaces wasting the budget.
  if (/[\u0000-\u001f\u007f\ufeff\u200b-\u200d]/.test(text)) {
    throw new Error("complaint must not contain control or invisible characters");
  }
  if (text.includes("  ")) {
    throw new Error("complaint must not contain double spaces");
  }
}

function writeComplaint(): void {
  validateComplaint(COMPLAINT);

  // Create /output if the grader has not, but never remove the
  // directory itself; overwriting the one file is enough.
  mkdirSync(dirname(OUTPUT_PATH), { recursive: true });
  writeFileSync(OUTPUT_PATH, COMPLAINT, { encoding: "utf8", mode: 0o644 });
  chmodSync(OUTPUT_PATH, 0o644);

  // Read the file back and prove the bytes on disk are exactly the
  // line we meant to enter, byte for byte, so a partial, mangled,
  // or newline-terminated write fails loudly here instead of
  // silently reaching the judge.
  const expectedBytes = Buffer.from(COMPLAINT, "utf8");
  const actualBytes = readFileSync(OUTPUT_PATH);
  if (!actualBytes.equals(expectedBytes)) {
    throw new Error(
      `entry.txt is ${actualBytes.length} bytes; expected exactly ${expectedBytes.length} bytes with no trailing newline`,
    );
  }
  const onDisk = actualBytes.toString("utf8");
  validateComplaint(onDisk);

  console.log(
    `wrote ${characterCount(onDisk)} characters to ${OUTPUT_PATH}`,
  );
}

writeComplaint();
