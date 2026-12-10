import assert from "node:assert/strict";
import { once } from "node:events";
import test from "node:test";
import express from "express";
import type { AddressInfo } from "node:net";
import type { PartnerApplicationInput } from "@workspace/api-zod";
import { buildPartnerNotification } from "../lib/partner-application";
import { createPartnerApplicationsRouter } from "./partner-applications";

const application: PartnerApplicationInput = {
  fullName: "Test Adviser",
  email: "adviser@example.com",
  role: "Produce consultant",
  country: "Ecuador",
  city: "Guayaquil",
  linkedin: "https://www.linkedin.com/in/test-adviser",
  campaignSource: "utm_source=whatsapp&utm_campaign=founding-partners",
  submissionId: "97f30cbc-1032-480d-a513-78e0ba156d09",
};

test("notification uses the approved owner-only test sender, every field, campaign and admin link", () => {
  const result = buildPartnerNotification(application);
  assert.deepEqual(result.email.to, ["barry@suply.ai"]);
  assert.equal(result.email.from, "Suply <onboarding@resend.dev>");
  assert.equal(result.email.reply_to, application.email);
  assert.equal(result.email.subject, "Partner application — Test Adviser, Ecuador");
  for (const value of [application.fullName, application.email, application.role,
    application.country, application.city!, application.linkedin!]) {
    assert.ok(result.email.html.includes(value));
  }
  assert.ok(result.email.html.includes("utm_source=whatsapp&amp;utm_campaign=founding-partners"));
  assert.ok(result.email.html.includes('href="https://suply.app/partners"'));
  assert.equal(result.idempotencyKey, buildPartnerNotification(application).idempotencyKey);
  assert.notEqual(result.idempotencyKey, buildPartnerNotification({ ...application, role: "Exporter" }).idempotencyKey);
});

test("applicant values are escaped in HTML and header newlines removed", () => {
  const result = buildPartnerNotification({ ...application, fullName: '<img src=x onerror="alert(1)">\r\nInjected' });
  assert.ok(!result.email.html.includes("<img"));
  assert.ok(result.email.html.includes("&lt;img"));
  assert.ok(!/[\r\n]/.test(result.email.subject));
});

test("API validates, sends one owner notification, handles failure and throttles", async () => {
  const sent: ReturnType<typeof buildPartnerNotification>[] = [];
  let fail = false;
  const app = express();
  app.use(express.json());
  app.use((req, _res, next) => {
    req.log = { info() {}, error() {} } as unknown as typeof req.log;
    next();
  });
  app.use(createPartnerApplicationsRouter(async (notification) => {
    if (fail) throw new Error("Provider unavailable");
    sent.push(notification);
  }));
  const server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
  const url = `http://127.0.0.1:${(server.address() as AddressInfo).port}/partner-applications`;
  const post = (body: unknown) => fetch(url, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
  });
  try {
    for (const invalid of [
      {}, { ...application, fullName: " " }, { ...application, email: "invalid" },
      { ...application, role: " " }, { ...application, country: " " },
      { ...application, fullName: "x".repeat(161) },
      { ...application, linkedin: "https://linkedin.com.evil.test/profile" },
      { ...application, linkedin: "javascript:alert(1)" },
    ]) {
      assert.equal((await post(invalid)).status, 400);
    }
    assert.equal(sent.length, 0);
    const response = await post({ ...application, fullName: " Test Adviser " });
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { success: true });
    assert.equal(sent.length, 1);
    assert.deepEqual(sent[0].email.to, ["barry@suply.ai"]);
    fail = true;
    const failed = await post(application);
    assert.equal(failed.status, 502);
    assert.equal((await failed.json() as { success?: boolean }).success, undefined);
    fail = false;
    for (let index = 0; index < 6; index++) assert.equal((await post(application)).status, 200);
    assert.equal((await post(application)).status, 429);
  } finally {
    server.closeAllConnections();
    await new Promise<void>((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
  }
});
