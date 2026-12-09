// Entry checker for the make.fun X-boost bounty, edition 2026-12-09.
//
// The program reads POSTS.json (a list of X post links the entrant quoted),
// checks that every link is well formed, belongs to one single X account,
// and contains no repeats. When everything checks out it copies POSTS.json
// into the output folder and proves the copy is byte-for-byte identical.
//
// Usage:
//   MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts
//
// Environment variables:
//   MAKEFUN_BOT_DIR     Folder holding POSTS.json (default: this file's folder).
//   MAKEFUN_OUTPUT_DIR  Folder receiving the verified copy (default: ./output
//                       next to this file).

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

// ---------------------------------------------------------------------------
// Small helpers
// ---------------------------------------------------------------------------

// Print an error and stop the program with a non-zero exit code.
function fail(message) {
  console.error(`Error: ${message}`);
  process.exit(1);
}

// Folder that contains this script, used as the default input folder.
function scriptDir() {
  return dirname(fileURLToPath(import.meta.url));
}

// ---------------------------------------------------------------------------
// Loading POSTS.json
// ---------------------------------------------------------------------------

// Read and parse POSTS.json from the given folder.
// Returns the raw file bytes together with the parsed "posts" array.
function loadPosts(botDir) {
  const postsPath = join(botDir, "POSTS.json");

  if (!existsSync(postsPath)) {
    fail(`POSTS.json was not found in ${botDir}.`);
  }

  let raw;
  try {
    raw = readFileSync(postsPath);
  } catch (err) {
    fail(`Could not read POSTS.json in ${botDir}: ${err.message}`);
  }

  let data;
  try {
    data = JSON.parse(raw.toString("utf8"));
  } catch (err) {
    fail(`POSTS.json is not valid JSON: ${err.message}`);
  }

  if (data === null || typeof data !== "object" || Array.isArray(data)) {
    fail('POSTS.json must be a JSON object with a "posts" key.');
  }

  const posts = data.posts;
  if (!Array.isArray(posts)) {
    fail('POSTS.json must contain a "posts" array of X post URLs.');
  }
  if (posts.length < 1 || posts.length > 4) {
    fail(
      `Expected between 1 and 4 post URLs, but POSTS.json lists ${posts.length}.`
    );
  }
  for (const entry of posts) {
    if (typeof entry !== "string" || entry.trim() === "") {
      fail("Every entry in \"posts\" must be a non-empty URL string.");
    }
  }

  return { raw, posts, postsPath };
}

// ---------------------------------------------------------------------------
// URL validation
// ---------------------------------------------------------------------------

// Hostnames we accept. twitter.com links are treated as x.com links.
const ACCEPTED_HOSTS = new Set(["x.com", "www.x.com", "twitter.com", "www.twitter.com"]);

// A valid X handle: 1 to 15 letters, digits or underscores.
const HANDLE_PATTERN = /^[A-Za-z0-9_]{1,15}$/;

// A valid X status id: 15 to 20 digits only.
const STATUS_ID_PATTERN = /^\d{15,20}$/;

// Inspect one raw URL string and return its normalized form plus the handle.
// Throws an Error describing the exact problem when the URL is not usable.
function parsePostUrl(rawUrl) {
  let url;
  try {
    url = new URL(rawUrl.trim());
  } catch {
    throw new Error(`"${rawUrl}" is not a well-formed URL.`);
  }

  if (url.protocol !== "https:") {
    throw new Error(`"${rawUrl}" must use https, not ${url.protocol}`);
  }
  if (!ACCEPTED_HOSTS.has(url.hostname.toLowerCase())) {
    throw new Error(
      `"${rawUrl}" must point at x.com (twitter.com links are also accepted).`
    );
  }
  if (url.search !== "" || url.hash !== "") {
    throw new Error(
      `"${rawUrl}" must be a plain post link without a query string or fragment.`
    );
  }

  // The path must look exactly like /<handle>/status/<id>, nothing more:
  // no trailing slash, no doubled slashes, no extra segments. Splitting on
  // "/" alone would silently forgive those, so match the shape strictly.
  const pathMatch = /^\/([^/]+)\/status\/([^/]+)$/.exec(url.pathname);
  if (pathMatch === null) {
    throw new Error(
      `"${rawUrl}" must have the shape https://x.com/<handle>/status/<id>.`
    );
  }

  const [, handle, statusId] = pathMatch;
  if (!HANDLE_PATTERN.test(handle)) {
    throw new Error(`"${handle}" in "${rawUrl}" is not a valid X handle.`);
  }
  if (!STATUS_ID_PATTERN.test(statusId)) {
    throw new Error(
      `Status id "${statusId}" in "${rawUrl}" must be 15 to 20 digits.`
    );
  }

  // Normalize so that twitter.com, casing and www variants compare equal.
  const normalized = `https://x.com/${handle.toLowerCase()}/status/${statusId}`;
  return { handle, normalized };
}

// Validate the whole list: shape, duplicates and single-account rule.
// Returns the shared handle (lowercase) when every check passes.
function validatePosts(posts) {
  const seen = new Set();
  let account = null;

  for (const rawUrl of posts) {
    let parsed;
    try {
      parsed = parsePostUrl(rawUrl);
    } catch (err) {
      fail(err.message);
    }

    if (seen.has(parsed.normalized)) {
      fail(`Duplicate post link found after normalization: ${parsed.normalized}`);
    }
    seen.add(parsed.normalized);

    const handleLower = parsed.handle.toLowerCase();
    if (account === null) {
      account = handleLower;
    } else if (handleLower !== account) {
      fail(
        `All quoted posts must come from one X account, but "${rawUrl}" belongs to @${parsed.handle} while the others belong to @${account}.`
      );
    }
  }

  return account;
}

// ---------------------------------------------------------------------------
// Copying and verifying
// ---------------------------------------------------------------------------

// Copy the source bytes into the output folder as POSTS.json, then read the
// copy back and compare it byte for byte. Returns the destination path.
function copyAndVerify(rawBytes, sourcePath, outputDir) {
  mkdirSync(outputDir, { recursive: true });

  const destPath = join(outputDir, "POSTS.json");
  if (resolve(destPath) === resolve(sourcePath)) {
    fail("MAKEFUN_OUTPUT_DIR must differ from the folder holding POSTS.json.");
  }

  try {
    writeFileSync(destPath, rawBytes);
  } catch (err) {
    fail(`Could not write the copy to ${destPath}: ${err.message}`);
  }

  let copied;
  try {
    copied = readFileSync(destPath);
  } catch (err) {
    fail(`Could not read back the copy at ${destPath}: ${err.message}`);
  }

  if (!copied.equals(rawBytes)) {
    fail(`The copy at ${destPath} differs from the original POSTS.json.`);
  }

  return destPath;
}

// ---------------------------------------------------------------------------
// Entry point
// ---------------------------------------------------------------------------

function main() {
  // Work out the input and output folders from the environment.
  const botDir = process.env.MAKEFUN_BOT_DIR || scriptDir();
  const outputDir =
    process.env.MAKEFUN_OUTPUT_DIR || join(scriptDir(), "output");

  // Load the list and check every link in it.
  const { raw, posts, postsPath } = loadPosts(botDir);
  const handle = validatePosts(posts);

  // Copy the file and prove the copy is identical, byte for byte.
  const destPath = copyAndVerify(raw, postsPath, outputDir);

  console.log(
    `Success: ${posts.length} post${posts.length === 1 ? "" : "s"} from @${handle} ` +
      `verified; POSTS.json was copied byte-for-byte to ${destPath}.`
  );
}

main();
