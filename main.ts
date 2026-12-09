// Entry program for the make.fun daily X-boost bounty. It runs on Node 22+
// using only the standard library and makes no network requests. The entry
// itself is the four quote posts on X listed in POSTS.json: all four from a
// single public account, each quoting a different @makefunai post and
// carrying the entrant's play code in its own words. This program just
// makes sure that list is well formed and passes a copy of it on to the
// output directory, where the bounty house collects it.
//
// Edition: boost-x-daily-20261209-2000 ("Boost make.fun's newest posts on X"),
// opened 10 Dec 2026 03:00 WIB, closes 11 Dec 2026 03:00 WIB.
//
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts
//
// Without MAKEFUN_OUTPUT_DIR the copy lands in ./output beside this file.
// MAKEFUN_BOT_DIR, when set, changes where POSTS.json is read from;
// otherwise it is read from this file's own directory.

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? HERE;
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? join(HERE, 'output');

function fail(message: string): never {
  console.error(`main.ts: ${message}`);
  process.exit(1);
}

// Load POSTS.json as text. If the file cannot be read at all, stop here
// with the reason: there is no useful fallback for a missing list.
function loadPostsText(): string {
  try {
    return readFileSync(join(BOT_DIR, 'POSTS.json'), 'utf8');
  } catch (err) {
    fail(`cannot read POSTS.json in ${BOT_DIR}: ${(err as Error).message}`);
  }
}

const raw = loadPostsText();

let parsed: unknown;
try {
  parsed = JSON.parse(raw);
} catch (err) {
  fail(`POSTS.json is not valid JSON: ${(err as Error).message}`);
}

// The document must be a plain object with a "posts" key. A bare array, a
// bare string, or a missing key are all common slips, so each one gets a
// message of its own describing what was actually found.
if (Array.isArray(parsed)) {
  fail('POSTS.json must be an object like {"posts": [...]}, not a bare array');
}
if (typeof parsed !== 'object' || parsed === null) {
  fail(`POSTS.json must be a JSON object, found ${typeof parsed}`);
}
if (!('posts' in parsed)) {
  fail('POSTS.json is missing the "posts" key');
}
const posts = (parsed as { posts: unknown }).posts;
if (!Array.isArray(posts)) {
  fail(`POSTS.json "posts" must be an array of URL strings, found ${typeof posts}`);
}
if (posts.length < 1 || posts.length > 4) {
  fail(`expected 1 to 4 posts, found ${posts.length}`);
}

// Each entry has to be a plain https://x.com/<handle>/status/<digits>
// address (twitter.com is the same site under its old name), and no post
// may appear twice. Failures name the post and its position in the list,
// so a bad entry can be tracked down without guessing. The status id must
// be 15-20 digits long (today's X ids are 19 digits); anything shorter or
// longer is a typo or a different kind of id. All four posts must also
// come from one single X account: the bounty allows at most four posts
// from one public account, and a mixed list would not be one entrant.
const seen = new Set<string>();
const handles = new Set<string>();
for (let index = 0; index < posts.length; index += 1) {
  const entry = posts[index];
  const where = `post ${index + 1}`;
  if (typeof entry !== 'string') {
    fail(`${where}: expected a URL string, found ${JSON.stringify(entry)}`);
  }
  let url: URL;
  try {
    url = new URL(entry);
  } catch {
    fail(`${where}: not a valid URL: ${entry}`);
  }
  if (url.protocol !== 'https:') {
    fail(`${where}: post URL must use https: ${entry}`);
  }
  if (url.hostname !== 'x.com' && url.hostname !== 'twitter.com') {
    fail(`${where}: post URL must be on x.com or twitter.com: ${entry}`);
  }
  const parts = url.pathname.split('/').filter(Boolean);
  if (parts.length !== 3 || parts[1] !== 'status' || !/^[0-9]+$/.test(parts[2] ?? '')) {
    fail(`${where}: post URL must look like https://x.com/<handle>/status/<id>: ${entry}`);
  }
  if ((parts[2] ?? '').length < 15 || (parts[2] ?? '').length > 20) {
    fail(`${where}: status id must be 15-20 digits, found ${(parts[2] ?? '').length}: ${entry}`);
  }
  handles.add((parts[0] ?? '').toLowerCase());
  const canonical = `https://x.com/${parts[0]}/status/${parts[2]}`;
  if (seen.has(canonical)) {
    fail(`${where}: duplicate post in list: ${entry}`);
  }
  seen.add(canonical);
}
if (handles.size !== 1) {
  fail(`all posts must come from one X account, found ${handles.size}: ${[...handles].join(', ')}`);
}
const handle = [...handles][0];

// The list is sound: copy it to the output directory, then read the copy
// back and compare it byte-for-byte with the original. A copy that
// differs by even one byte is not the entrant's list, so stop instead of
// handing the bounty house a corrupted file.
mkdirSync(OUTPUT_DIR, { recursive: true });
try {
  copyFileSync(join(BOT_DIR, 'POSTS.json'), join(OUTPUT_DIR, 'POSTS.json'));
} catch (err) {
  fail(`could not write POSTS.json to ${OUTPUT_DIR}: ${(err as Error).message}`);
}
const written = readFileSync(join(OUTPUT_DIR, 'POSTS.json'));
if (!Buffer.from(raw, 'utf8').equals(written)) {
  fail(`output POSTS.json differs from the original in ${BOT_DIR}`);
}

console.log(`main.ts: copied ${posts.length} post(s) from @${handle} in POSTS.json to ${join(OUTPUT_DIR, 'POSTS.json')} (verified byte-for-byte)`);
