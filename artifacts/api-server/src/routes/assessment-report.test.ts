import assert from "node:assert/strict";
import { once } from "node:events";
import test from "node:test";
import express from "express";
import type { AddressInfo } from "node:net";
import router from "./assessment-report";

const valid = {
  category: "produce",
  mode: "air",
  maturity: "mixed",
  originRegion: "América Latina",
  destMarket: "USA",
  annualVolume: 500,
  email: "buyer@example.com",
  lang: "es",
};

test("only values the assessment offers reach the emails", async () => {
  delete process.env.BREVO_API_KEY;
  const app = express();
  app.use(express.json());
  app.use((req, _res, next) => {
    (req as unknown as { log: object }).log = { info() {}, error() {} };
    next();
  });
  app.use(router);
  const server = app.listen(0);
  await once(server, "listening");
  const url = `http://127.0.0.1:${(server.address() as AddressInfo).port}/assessment-report`;
  const post = (body: unknown) =>
    fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) }).then((r) => r.status);
  try {
    for (const bad of [
      { ...valid, email: "" },
      { ...valid, email: '"><img src=x>@example.com' },
      { ...valid, email: "not-an-address" },
      { ...valid, category: "<b>produce</b>" },
      { ...valid, category: "__proto__" },
      { ...valid, mode: "teleport" },
      { ...valid, maturity: "constructor" },
    ]) {
      assert.equal(await post(bad), 400, JSON.stringify(bad));
    }
    // A valid request, including the "both" answer, gets past validation; with no mail key the send fails.
    assert.equal(await post(valid), 500);
    assert.equal(await post({ ...valid, originRegion: "<script>", destMarket: 42 }), 500);
  } finally {
    server.close();
  }
});
