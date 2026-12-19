const test = require("node:test"), assert = require("node:assert");
const { runOne, loadNetwork } = require("../model/model.js");

test("the invented network has 12 nodes", () => assert.strictEqual(loadNetwork().ids.length, 12));
test("same settings give the same result", () => assert.deepStrictEqual(runOne({ seed: "A+B", threshold: 0.5 }), runOne({ seed: "A+B", threshold: 0.5 })));
test("a low threshold reaches everyone", () => assert.strictEqual(runOne({ seed: "A", threshold: 0.25 }).reached, 12));
test("a high threshold stays at the seeds", () => assert.strictEqual(runOne({ seed: "A+B", threshold: 0.75 }).reached, 2));
test("bad settings are refused", () => {
  assert.throws(() => runOne({ threshold: 0 }));
  assert.throws(() => runOne({ seed: "Z" }));
});
