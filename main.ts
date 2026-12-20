// What the Fridge Grumbles at 2 AM
// One cold complaint, written deterministically to /output/entry.txt.

import { chmodSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const OUTPUT_PATH = "/output/entry.txt";
const MAX_CHARACTERS = 139;

// The fridge has been stared into once too often, and it keeps receipts
// at exactly the temperature it keeps everything else.
const COMPLAINT =
  "Stare into me at 2 AM again and I'll tell the freezer what you whispered to that cheesecake. I keep everything cold, including grudges.";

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
}

function writeComplaint(): void {
  validateComplaint(COMPLAINT);

  // Create /output if the grader has not, but never remove the
  // directory itself; overwriting the one file is enough.
  mkdirSync(dirname(OUTPUT_PATH), { recursive: true });
  writeFileSync(OUTPUT_PATH, COMPLAINT, { encoding: "utf8", mode: 0o644 });
  chmodSync(OUTPUT_PATH, 0o644);

  // Read the file back and prove the bytes on disk are the line we
  // meant to enter, so a partial or mangled write fails loudly here
  // instead of silently reaching the judge.
  const onDisk = readFileSync(OUTPUT_PATH, "utf8");
  if (onDisk !== COMPLAINT) {
    throw new Error("entry.txt does not match the intended complaint");
  }
  validateComplaint(onDisk);

  console.log(
    `wrote ${characterCount(onDisk)} characters to ${OUTPUT_PATH}`,
  );
}

writeComplaint();
