import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const PNG_SIGNATURE = Buffer.from([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
]);

// CRC-32 (IEEE 802.3, polynomial 0xEDB88320), table built at start-up.
const CRC_TABLE: Uint32Array = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(data: Buffer): number {
  let crc = 0xffffffff;
  for (let i = 0; i < data.length; i += 1) {
    crc = CRC_TABLE[(crc ^ data[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function fail(message: string): never {
  throw new Error(message);
}

// Check that the bytes form one whole PNG: correct signature, an IHDR
// first chunk describing a 1024 x 1024, 8-bit, RGB or RGBA image, every
// chunk carrying a valid CRC-32, and the chunks ending exactly at the
// last byte with an empty IEND chunk.
function validatePng(bytes: Buffer): void {
  if (
    bytes.length < 8 ||
    !bytes.subarray(0, 8).equals(PNG_SIGNATURE)
  ) {
    fail("not a PNG file: bad 8-byte signature");
  }

  let offset = 8;
  let firstChunk = true;
  let seenIend = false;

  while (offset + 8 <= bytes.length) {
    const length = bytes.readUInt32BE(offset);
    const type = bytes.subarray(offset + 4, offset + 8).toString("latin1");
    const dataStart = offset + 8;
    const dataEnd = dataStart + length;
    const chunkEnd = dataEnd + 4;
    if (chunkEnd > bytes.length) {
      fail(`chunk ${type} overruns the end of the file`);
    }

    const storedCrc = bytes.readUInt32BE(dataEnd);
    const typeAndData = Buffer.concat([
      bytes.subarray(offset + 4, offset + 8),
      bytes.subarray(dataStart, dataEnd),
    ]);
    if (crc32(typeAndData) !== storedCrc) {
      fail(`chunk ${type} has a bad CRC-32`);
    }

    if (firstChunk) {
      if (type !== "IHDR") {
        fail("first chunk is not IHDR");
      }
      if (length !== 13) {
        fail("IHDR length is not 13");
      }
      const width = bytes.readUInt32BE(dataStart);
      const height = bytes.readUInt32BE(dataStart + 4);
      const bitDepth = bytes[dataStart + 8];
      const colorType = bytes[dataStart + 9];
      if (width !== 1024 || height !== 1024) {
        fail(`image is ${width}x${height}, not 1024x1024`);
      }
      if (bitDepth !== 8) {
        fail(`bit depth is ${bitDepth}, not 8`);
      }
      if (colorType !== 2 && colorType !== 6) {
        fail(`colour type is ${colorType}, not RGB (2) or RGBA (6)`);
      }
      firstChunk = false;
    }

    if (type === "IEND") {
      if (length !== 0) {
        fail("IEND length is not 0");
      }
      if (chunkEnd !== bytes.length) {
        fail("trailing bytes after the IEND chunk");
      }
      seenIend = true;
      offset = chunkEnd;
      break;
    }

    offset = chunkEnd;
  }

  if (!seenIend) {
    fail("missing IEND chunk");
  }
  if (offset !== bytes.length) {
    fail("chunks do not exactly consume the file");
  }
}

function sha256Hex(bytes: Buffer): string {
  return createHash("sha256").update(bytes).digest("hex");
}

const source = readFileSync(new URL("entry.png", import.meta.url));

// Reject oversized files before any further validation: a news-image
// entry must fit the 1 MiB limit, so a larger file is an error, not
// something to copy through and discover later.
const MAX_PNG_BYTES = 1_048_576;
if (source.length > MAX_PNG_BYTES) {
  fail(
    `entry.png is ${source.length} bytes, over the ${MAX_PNG_BYTES}-byte limit`,
  );
}
validatePng(source);

const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
mkdirSync(outDir, { recursive: true });
const target = join(outDir, "entry.png");
writeFileSync(target, source);

const written = readFileSync(target);
if (written.length !== source.length) {
  fail(
    `length mismatch after copy: wrote ${written.length} bytes, ` +
      `source has ${source.length}`,
  );
}
const sourceHash = sha256Hex(source);
const writtenHash = sha256Hex(written);
if (sourceHash !== writtenHash) {
  fail("SHA-256 mismatch after copy");
}

console.log(`entry.png: ${written.length} bytes`);
console.log(`sha256: ${writtenHash}`);
console.log(`wrote ${target}`);
