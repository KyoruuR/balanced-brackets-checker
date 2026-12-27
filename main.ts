import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const inputDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const [file] = readdirSync(inputDir);
const data = readFileSync(join(inputDir, file));

// Only the six ASCII bracket bytes count; every other byte is ignored.
// UTF-8 continuation/lead bytes are never ASCII, so scanning raw bytes
// is exact for text in any script. Lines end at LF (10) and nowhere else.
// Sized to the whole file, so no nesting depth can overflow it.
const stack = new Uint8Array(data.length);
const out = Buffer.alloc(3000000);
let depth = 0;
let bad = false;
let o = 0;

for (let i = 0; i < data.length; i++) {
  const c = data[i];
  if (c === 10) {
    if (!bad && depth === 0) {
      out[o++] = 116; out[o++] = 114; out[o++] = 117; out[o++] = 101; out[o++] = 10;
    } else {
      out[o++] = 102; out[o++] = 97; out[o++] = 108; out[o++] = 115; out[o++] = 101; out[o++] = 10;
    }
    depth = 0;
    bad = false;
  } else if (!bad) {
    if (c === 40) stack[depth++] = 41;
    else if (c === 91) stack[depth++] = 93;
    else if (c === 123) stack[depth++] = 125;
    else if (c === 41 || c === 93 || c === 125) {
      if (depth === 0 || stack[--depth] !== c) bad = true;
    }
  }
}

writeFileSync(join(outputDir, file.slice(0, -2) + 'out'), out.subarray(0, o));
