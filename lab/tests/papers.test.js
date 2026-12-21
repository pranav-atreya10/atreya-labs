/*
 * Every copy of a paper PDF (papers/all/ and each project or question folder's paper.pdf) must be byte-identical to
 * its source papers/<name>/main.pdf. Run: node --test lab/tests/*.test.js  (fix with scripts/sync-papers.sh)
 */
const test = require("node:test"), assert = require("node:assert");
const fs = require("fs"), path = require("path");
const { spawnSync } = require("child_process");
const REPO = path.resolve(__dirname, "..", "..");
const script = fs.readFileSync(path.join(REPO, "scripts/sync-papers.sh"), "utf8");
const map = [...script.matchAll(/^\s+"([^|"]+)\|([^|"]+)\|([^|"]+)"$/gm)].map((m) => ({ name: m[1], flat: m[2], copy: m[3] }));

test("the sync script lists ten papers, each with a source PDF", () => {
  assert.strictEqual(map.length, 10);
  for (const m of map) assert.ok(fs.existsSync(path.join(REPO, "papers", m.name, "main.pdf")), m.name);
});

test("every paper copy is byte-identical to its source", () => {
  for (const m of map) {
    const src = fs.readFileSync(path.join(REPO, "papers", m.name, "main.pdf"));
    for (const dst of [path.join(REPO, "papers/all", m.flat), path.join(REPO, m.copy)]) {
      assert.ok(fs.existsSync(dst), "missing " + dst);
      assert.ok(src.equals(fs.readFileSync(dst)), "differs from source: " + dst);
    }
  }
});

test("papers/all holds only the ten PDFs and README.md, with safe file names", () => {
  const files = fs.readdirSync(path.join(REPO, "papers/all")).sort();
  assert.deepStrictEqual(files, [...map.map((m) => m.flat), "README.md"].sort());
  for (const f of files) assert.match(f, /^[A-Za-z0-9 ._-]+$/);
});

test("scripts/sync-papers.sh --check agrees", { skip: process.platform === "win32" }, () => {
  const r = spawnSync("bash", [path.join(REPO, "scripts/sync-papers.sh"), "--check"], { encoding: "utf8" });
  assert.strictEqual(r.status, 0, r.stdout + r.stderr);
});
