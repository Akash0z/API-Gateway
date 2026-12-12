const test = require("node:test");
const assert = require("node:assert");
const { compose } = require("../src/core/pipeline");

test("plugins run in, then out in reverse order", async () => {
  const log = [];
  const mk = (n) => ({
    handle: async (ctx, next) => {
      log.push(`${n}-in`);
      await next();
      log.push(`${n}-out`);
    },
  });

  await compose([mk("a"), mk("b")])({}, async () => log.push("proxy"));

  assert.deepEqual(log, ["a-in", "b-in", "proxy", "b-out", "a-out"]);
});

test("a plugin can stop the chain", async () => {
  let reached = false;
  const stopper = { handle: async () => {} };   // never calls next()

  await compose([stopper])({}, async () => { reached = true; });

  assert.equal(reached, false);
});

test("calling next twice throws", async () => {
  const bad = { handle: async (ctx, next) => { await next(); await next(); } };
  await assert.rejects(compose([bad])({}, async () => {}), /twice/);
});