const test = require("node:test");
const assert = require("node:assert");
const { Trie } = require("../src/core/trie");

function build() {
  const t = new Trie();
  t.insert("/api/orders/*", "orders");
  t.insert("/api/orders/health", "health");
  t.insert("/api/orders/admin/*", "admin");
  t.insert("/api/users/*", "users");
  return t;
}

test("wildcard matches deeper paths", () => assert.equal(build().match("/api/orders/42"), "orders"));
test("wildcard matches its own base path", () => assert.equal(build().match("/api/orders"), "orders"));
test("exact beats wildcard", () => assert.equal(build().match("/api/orders/health"), "health"));
test("longest wildcard wins", () => assert.equal(build().match("/api/orders/admin/x/y"), "admin"));
test("query string is ignored", () => assert.equal(build().match("/api/users/1?a=b"), "users"));
test("unknown path returns null", () => assert.equal(build().match("/api/shipping/1"), null));
test("exact does not match deeper path", () => assert.equal(build().match("/api/orders/health/x"), "orders"));