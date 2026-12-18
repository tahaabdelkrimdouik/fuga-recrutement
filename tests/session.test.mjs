import assert from "node:assert/strict";
import test from "node:test";
import { DUREE, lireSession, roleDuCode, signerSession } from "../lib/session.ts";

const codes = { rh: "code-rh", resto: "code-resto" };

test("each code opens its own access, and an empty or missing code opens nothing", () => {
  assert.equal(roleDuCode(" Code-RH ", codes), "rh");
  assert.equal(roleDuCode("code-resto", codes), "resto");
  for (const faux of ["", " ", "autre", "undefined"]) assert.equal(roleDuCode(faux, { rh: undefined, resto: "" }), null);
});

test("a changed, expired or revoked session is refused", async () => {
  const cookie = await signerSession("resto", codes, "s", 0);
  assert.equal(await lireSession(cookie, codes, "s", 0), "resto");
  assert.equal(await lireSession(cookie.replace("resto", "rh"), codes, "s", 0), null);
  assert.equal(await lireSession(cookie.replace(`.${DUREE}.`, `.${DUREE * 2}.`), codes, "s", 0), null);
  assert.equal(await lireSession(cookie, codes, "s", (DUREE + 1) * 1000), null);
  assert.equal(await lireSession(cookie, { ...codes, resto: "nouveau" }, "s", 0), null);
  assert.equal(await lireSession(cookie, { ...codes, resto: undefined }, "s", 0), null);
  assert.equal(await lireSession(undefined, codes, "s", 0), null);
});
